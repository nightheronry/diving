uniform sampler2D uN0, uN1, uN2, uFoam, uWash;
uniform vec2 uOrigin;
uniform float uInvSize;
varying vec3 vWorld;
varying vec4 vWater;
varying vec2 vSmall;
varying float vChop, vLight;
uniform vec4 uWave, uRidge;
varying vec4 vRogue;
varying vec4 vClipPos;
uniform sampler2D uWhale, uJellies, uRuins;
uniform vec4 uEncounter;
// Unified Diving World Refraction & Interactive Ripple Uniforms
uniform sampler2D uRefractTex, uRefractDepth, uRippleTex, uWaterTex;
uniform vec2 uRippleCenter;
uniform float uRippleSize;
uniform mat4 uInvProjMatrix, uCameraWorldMatrix;

vec3 reconstructWorldPos(vec2 uv, float depth) {
  vec4 clip = vec4(uv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0);
  vec4 viewP = uInvProjMatrix * clip;
  float invW = 1.0 / (max(abs(viewP.w), 1e-5) * (viewP.w < 0.0 ? -1.0 : 1.0));
  return (uCameraWorldMatrix * (viewP * invW)).xyz;
}

vec3 dielectricFresnel(float cosThetaI, float n1, float n2) {
  float sin2I = max(0.0, 1.0 - cosThetaI * cosThetaI);
  float eta = n1 / n2;
  float sin2T = eta * eta * sin2I;
  if (sin2T >= 1.0) return vec3(1.0, 0.0, 0.0);
  float cosT = sqrt(max(0.0, 1.0 - sin2T));
  float rs = (n1 * cosThetaI - n2 * cosT) / max(n1 * cosThetaI + n2 * cosT, 1e-5);
  float rp = (n1 * cosT - n2 * cosThetaI) / max(n1 * cosT + n2 * cosThetaI, 1e-5);
  return vec3(clamp(0.5 * (rs * rs + rp * rp), 0.0, 1.0), 1.0, cosT);
}

vec3 reflectedSky(vec3 r) {
  float t = max(.0, r.y);
  float h = smoothstep(-.16,.13,r.y);
  float s = lightPath(r,uLight);
  vec2 reflectedUV = vec2(.64+.19*r.x+.13*r.z,.13+t*.84);
  float pattern = textureLod(uSky,reflectedUV,3.5).g;
  float front = pow(s,18.);
  float bolt = pow(lightPath(r,uBolt), 60.);
  vec3 base = vec3(.026,.052,.094) + vec3(.139,.179,.228)*exp(-t*6.);
  base += vec3(.24,.32,.44)*front*exp(-abs(t-.18)*3.4);
  base += vec3(.44,.58,.74)*glint(r,uLight,58.);
  base += whiteFlash * uFlash * (.094 + bolt * .74 + glint(r,uBolt,126.)*2.1);
  // The lower hemisphere reflects the surrounding water and distant foam.
  // Keep its blue bounce in grazing reflections between overlapping swells.
  vec3 bounce = vec3(.0085,.025,.039) + vec3(.024,.031,.041)*front;
  return mix(bounce * (1.+uFlash*.8),base,h) * (.59 + pattern*.91);
}

float lamp(vec3 delta, vec3 n, vec3 eye) {
  float d = dot(delta,delta);
  vec3 light = delta * inversesqrt(.001+d);
  float a = sat(dot(n,normalize(eye + light)));
  return (pow(a,193.)*21. + pow(a,29.)*.38 + .037*sat(dot(n,light))) / (1. + d*.98);
}

void main() {
  vec3 toEye = cameraPosition - vWorld;
  float dist = max(length(toEye), 1e-4);
  vec3 eye = toEye / dist;
  vec2 screenUv = clamp((vClipPos.xy / max(vClipPos.w, 1e-4)) * 0.5 + 0.5, vec2(0.001), vec2(0.999));

  // At a silhouette, one pixel may straddle two surfaces metres apart.
  // Limit the sample footprint in metres before selecting mips.
  float px = dist / max(uSize.y, 1.0);
  float area = max(length(dFdx(vWater.xy)),length(dFdy(vWater.xy)));
  float mip = log2(128. * clamp(area,.85*px,5.1*px));
  vec4 w0 = textureLod(uN0,vWater.xy/SPAN0 + .5/128.,mip-log2(SPAN0));
  vec4 w1 = textureLod(uN1,vWater.zw/SPAN1 + .5/128.,mip-log2(SPAN1));
  vec4 w2 = textureLod(uN2,vSmall/SPAN2 + .5/128.,mip-log2(SPAN2));
  vec2 n0 = (w0.rg-.5)/.31;
  vec2 n1 = (w1.rg-.5)/.31;
  vec2 n2 = (w2.rg-.5)/.31;

  // Interactive diver/whale surface ripples near the coastal reef bay
  vec2 ripSlope = vec2(0.0);
  float ripCurv = 0.0;
  vec2 ruv = (vWater.xy - uRippleCenter) / max(uRippleSize, 1.0) + 0.5;
  if (ruv.x > 0.02 && ruv.x < 0.98 && ruv.y > 0.02 && ruv.y < 0.98) {
    vec4 rInfo = texture2D(uRippleTex, ruv);
    vec2 rEdge = min(ruv, 1.0 - ruv);
    float rMask = smoothstep(0.02, 0.10, min(rEdge.x, rEdge.y)) * (1.0 - smoothstep(65.0, 140.0, dist));
    ripSlope = clamp(rInfo.gb, vec2(-1.2), vec2(1.2)) * 0.95 * rMask;
    ripCurv = clamp(-rInfo.a * 0.35 + length(ripSlope) * 0.85, 0.0, 1.4) * rMask;
  }

  // Sheltered 2-Zone Mask following the EXACT winding Forest Creek Valley (溪谷):
  //  1. Winding S-curve Creek Mouth entering at x≈+11.5, sweeping East to +21.5 around the olive-green headland!
  //  2. Inland Meandering Forest Creek Valley (z ∈ [-198, -502], trimmed to x ∈ [-28, +30])
  float sCreek = clamp(-108.0 - vWorld.z, 0.0, 390.0);
  float mouthCx = 11.5 * (1.0 - smoothstep(0.0, 42.0, sCreek)) + 21.5 * exp(-pow((sCreek - 40.0) / 26.0, 2.0)) + 11.2 * smoothstep(50.0, 105.0, sCreek);
  float mouthZ = smoothstep(106.0, 134.0, -vWorld.z) * (1.0 - smoothstep(198.0, 226.0, -vWorld.z));
  float mouthX = 1.0 - smoothstep(10.5, 20.5, abs(vWorld.x - mouthCx));
  float lakeZ = smoothstep(194.0, 224.0, -vWorld.z) * (1.0 - smoothstep(498.0, 526.0, -vWorld.z));
  float lakeX = (1.0 - smoothstep(28.0, 48.0, -vWorld.x)) * (1.0 - smoothstep(28.0, 46.0, vWorld.x));
  float riverMask = clamp(max(mouthZ * mouthX, lakeZ * lakeX), 0.0, 1.0);
  float wfFoam = 0.0;
  if (riverMask > 0.005) {
    // 2-PHASE BOUNDED FLOWMAP ADVECTION (Houdini/Valve standard):
    // Phase wraps cleanly in [0..1) so UV offset NEVER grows unboundedly with uTime -> ZERO radial starburst spokes!
    float ph0 = fract(uTime * 0.44);
    float ph1 = fract(uTime * 0.44 + 0.5);
    float phBlend = abs(2.0 * ph0 - 1.0); // 0 at ph0=0.5, 1 at ph0=0/1

    // 1. West Estuary Coastal Tributary Cascade line source at x ∈ [-27..-21], z = -144.6
    vec2 wf1Close = vec2(clamp(vWorld.x, -27.2, -20.8), -144.6);
    vec2 wf1Vec = vWorld.xz - wf1Close;
    float wf1R = length(wf1Vec);
    vec2 wf1Flow = normalize(wf1Vec + vec2(0.0, 2.6));
    float j1Env = exp(-wf1R * 0.14) * (1.0 - smoothstep(7.0, 19.0, wf1R));
    vec2 c1A = texture2D(uN2, vWorld.xz * 0.24 - wf1Flow * ph0 * 0.42).rg - 0.5;
    vec2 c1B = texture2D(uN2, vWorld.xz * 0.24 - wf1Flow * ph1 * 0.42 + vec2(0.37, 0.61)).rg - 0.5;
    float f1A = texture2D(uFoam, vWorld.xz * 0.13 - wf1Flow * ph0 * 0.46).r;
    float f1B = texture2D(uFoam, vWorld.xz * 0.13 - wf1Flow * ph1 * 0.46 + vec2(0.41, 0.29)).r;
    float f1 = mix(f1A, f1B, phBlend);
    ripSlope += mix(c1A, c1B, phBlend) * 0.55 * j1Env;
    wfFoam += exp(-wf1R * 0.22) * smoothstep(0.18, 0.74, f1 + exp(-wf1R * 0.38) * 0.62) * 1.15;

    // 2. Grand Headwaters Houdini Multi-Stream Waterfall crash zone: wide line source x ∈ [-11.0..+11.0], z = -490.2
    //    Eliminates single-point pole completely and surges whitewater organically across the rocky plunge amphitheater!
    vec2 wf2Close = vec2(clamp(vWorld.x, -11.0, 11.0), -490.2);
    vec2 wf2Vec = vWorld.xz - wf2Close;
    float wf2R = length(wf2Vec);
    // Smooth outward + downstream surge vector (nonzero everywhere -> ZERO singularity!)
    vec2 wf2Flow = normalize(vec2(wf2Vec.x * 0.58, max(wf2Vec.y, 0.0) + 3.6));
    float j2Env = exp(-wf2R * 0.075) * (1.0 - smoothstep(14.0, 36.0, wf2R));

    // Dual-scale bounded 2-phase turbulent chop (crisp natural water disturbance, zero stretched spokes!)
    vec2 j2A0 = texture2D(uN2, vWorld.xz * 0.22 - wf2Flow * ph0 * 0.44).rg - 0.5;
    vec2 j2A1 = texture2D(uN2, vWorld.xz * 0.22 - wf2Flow * ph1 * 0.44 + vec2(0.37, 0.61)).rg - 0.5;
    vec2 j2B0 = texture2D(uN2, vWorld.xz * 0.56 - wf2Flow * ph0 * 0.58 + vec2(0.19, 0.43)).rg - 0.5;
    vec2 j2B1 = texture2D(uN2, vWorld.xz * 0.56 - wf2Flow * ph1 * 0.58 + vec2(0.67, 0.13)).rg - 0.5;
    vec2 j2Chop = mix(j2A0, j2A1, phBlend) * 0.58 + mix(j2B0, j2B1, phBlend) * 0.38;
    ripSlope += j2Chop * j2Env;

    // High-contrast Houdini cellular whitewater foam webs surging out from the impact zone & fading into dark glossy plunge water!
    float fm0 = texture2D(uFoam, vWorld.xz * 0.125 - wf2Flow * ph0 * 0.48 + j2Chop * 0.18).r;
    float fm1 = texture2D(uFoam, vWorld.xz * 0.125 - wf2Flow * ph1 * 0.48 + j2Chop * 0.18 + vec2(0.41, 0.29)).r;
    float fmFine0 = texture2D(uFoam, vWorld.xz * 0.30 - wf2Flow * ph0 * 0.64).r;
    float fmFine1 = texture2D(uFoam, vWorld.xz * 0.30 - wf2Flow * ph1 * 0.64 + vec2(0.53, 0.17)).r;
    float fmBase = mix(fm0, fm1, phBlend);
    float fmFine = mix(fmFine0, fmFine1, phBlend);
    float cellWeb = smoothstep(0.36, 0.82, fmBase * 0.58 + fmFine * 0.56);
    float crashBoil = exp(-wf2R * 0.21) * (0.72 + 0.55 * fmBase);
    float driftWeb = exp(-wf2R * 0.078) * cellWeb * 0.86;
    wfFoam += crashBoil + driftWeb;

    // Gentle capillary micro-ripples ported from land.glsl lake() for crisp vertical molten-gold sun shimmer!
    vec2 flowUv = vWorld.xz * vec2(0.18, 0.34) + vec2(0.02 * uTime, -0.14 * uTime);
    vec2 flowRip = (texture2D(uN2, flowUv).rg - 0.5) * mix(0.42, 0.18, uForestDrive);
    ripSlope += flowRip * riverMask;
  }

  // Calm open-ocean swells inside the sheltered Alpine Lake & Forest River so sunset reflects like liquid gold!
  float riverCalm = 1.0 - riverMask * mix(0.86, 0.96, uForestDrive);
  n0 *= riverCalm;
  n1 *= mix(1.0, mix(0.28, 0.09, uForestDrive), riverMask);
  n2 *= mix(1.0, mix(0.45, 0.16, uForestDrive), riverMask);

  // Boat wake & hull wash field (shared across both Calm & Storm!)
  vec2 local = hullSpace(vWorld.xz);
  vec2 eddy = n1*.76+n2*.32;
  vec3 wake = wakeField(uWash, (vWorld.xz - uOrigin + eddy)*uInvSize);
  float speed = smoothstep(.3,9.,abs(uAxis.z));
  float rim = abs(local.x) - (2.02 - 2.*smoothstep(2.,6.65,-local.y));
  float along = 1.-smoothstep(5.8,6.9,abs(local.y));
  float side = exp(-sq((rim-.33)*.84))*along;
  float churn = max(max(wake.r,wake.g),side * (.23+.77*speed));
  float shipShadow = (1.-smoothstep(0.,2.3,rim)) * (1.-smoothstep(5.8,8.5,abs(local.y)));

  vec2 windUV = vSmall + vec2(.413,-.682)*vWorld.y + .24*n1;
  vec2 tiny = textureLod(uN2, windUV.yx*.675 + uTime * vec2(.077,-.032),mip-1.05).gr - .5;
  vec2 rain = textureLod(uN2, (vSmall-.54*n1)*.928 + uTime*vec2(.072,.313),mip-.66).rg - .5;

  float windDetail = mix(0.28, 1.0, uStormMix);
  vec2 slope = n0 + n1*(.78 + .67*w0.b) + n2*(.82+.51*w1.b) + tiny*(1.48*windDetail) + rain*(1.04*uStormMix);
  vec2 longSlope = n0 + .72*n1 + vRogue.xy;
  float facing = dot(eye,normalize(vec3(longSlope.x,1.,longSlope.y)));
  float grazing = (1.-smoothstep(.037,.314,facing)) * (1.-smoothstep(26.,65.,dist));
  vec2 wind = vec2(.116,-.064)*uTime;
  float level = log2(px*103.);
  vec2 frontFace = textureLod(uN2,vWorld.xy*.68+wind,level).rg-.5;
  vec2 sideFace = textureLod(uN2,vWorld.zy*.73-wind,level).gr-.5;
  vec2 face = mix(sideFace,frontFace,smoothstep(.23,.83,abs(eye.z)));
  slope = mix(slope,n0+n1+face*3.49,.802*grazing*uStormMix);
  slope += churn*(n1*.4 + n2*.75 + tiny*1.32);
  slope += vRogue.xy + ripSlope * (1.0 - 0.65 * uStormMix);
  vec3 normal = normalize(vec3(slope.x,1.,slope.y));
  normal = normalize(normal+eye*(.27*grazing*uStormMix*max(0.,.174-dot(normal,eye))));

  float uwCam = 1.0 - smoothstep(uCamWaveY - 0.14, uCamWaveY + 0.14, cameraPosition.y);

  // ============================================================================
  // A. ABOVE-WATER UNIFIED OCEAN (Seamless Calm Tropical Reef <-> 100% Storm Passage!)
  // ============================================================================
  vec3 aboveCol = vec3(0.0);
  if (uwCam < 0.999) {
    float noV = sat(dot(normal,eye));
    vec3 refl = reflect(-eye, normal);
    vec2 foamUV = mix(vWater.xy,vWater.zw,.35) + n1*.174 + n2*.043 + vec2(.34,-.79)*uTime;
    vec2 streak = vec2(.87*foamUV.x+.49*foamUV.y, -.49*foamUV.x+.87*foamUV.y);
    float lace = texture2D(uFoam,streak*vec2(.046,.082)).r;
    float detail = texture2D(uFoam,vSmall.yx*.182 + n2*.063 + vec2(-.2,.08)*uTime).r;
    float spume = texture2D(uFoam,foamUV.yx*.043 - n0*.084).r;
    float network = sat(lace*1.02 + detail*.28 + spume*.19);
    float stream = texture2D(uFoam,vec2(foamUV.x*.124,foamUV.y*.064)+n0*.072).r;
    float wash = sat(churn * (.19 + 1.24*stream + .48*network) + wake.b * (.24 + detail*.91));

    // ---- A1. 100% Authentic Storm Passage Surface Shading ----
    vec3 stormCol = vec3(0.0);
    if (uStormMix > 0.002) {
      float top = smoothstep(-2.8,4.3,vWorld.y);
      float curl = smoothstep(.34,.89,w0.b*.77 + w1.b*.53 + vChop*.3);
      float shadow = sat(.32 + .68*top - dot(n0,uLight.xz)*.49);
      float back = pow(sat(dot(-eye,normalize(uLight+vec3(0.,-.15,0.)))),5.);
      float sun = glint(refl,uLight,305.)*3.8 + glint(refl,uLight,1180.)*7.;
      float strike = glint(refl,uBolt,420.)*14.*uFlash;
      vec3 scatter = vec3(.0021,.009,.017) + vec3(.002,.018,.024)*top;
      scatter += vec3(.001,.071,.068) * (curl*(.39+.61*top)+.22*top) * (.47+1.5*back);
      scatter *= (.42+.69*shadow) * (1.+uFlash*(.72+2.15*curl));
      float fresnel = .023 + .92*fifth(1.-noV);
      vec3 mirror = reflectedSky(refl);
      vec3 water = mix(scatter,mirror,fresnel) + whiteFlash*(sun+strike)*(.09+fresnel);
      water *= (.49 + .58*shadow)*(.55+.45*vLight)*(1.-.78*shipShadow);

      // Unified Reef-Bay Underwater Transmission during Storm Mode:
      // Lets shallow coral reefs, whales, shark & shipwreck glow moodily beneath churning emerald storm swells
      // while deep boundless open sea (>28m) remains 100% pure dark Storm Passage abyss!
      float sRefrFade = smoothstep(48.0, 175.0, dist);
      if (sRefrFade < 0.99) {
        vec2 sRefrOff = normal.xz * (-0.036 / max(1.0 + dist * 0.035, 1.0)) * (1.0 - sRefrFade);
        vec2 sRefrUv = clamp(screenUv + sRefrOff, vec2(0.002), vec2(0.998));
        float sRefrDepth = texture2D(uRefractDepth, sRefrUv).r;
        if (sRefrDepth < 0.9992) {
          vec3 sRefrWorld = reconstructWorldPos(sRefrUv, sRefrDepth);
          if (sRefrWorld.y < vWorld.y - 0.12) {
            float sPath = clamp(length(sRefrWorld - vWorld), 0.3, 48.0);
            vec3 sTv = exp(-vec3(0.28, 0.088, 0.072) * sPath) * (1.0 - sRefrFade);
            float sTrans = (1.0 - 0.68 * fresnel) * smoothstep(0.04, 0.36, eye.y);
            vec3 sUnder = texture2D(uRefractTex, sRefrUv).rgb;
            sUnder *= vec3(0.34, 0.62, 0.68) * (0.50 + 0.40 * vLight + uFlash * 0.85);
            float reefBlend = clamp(max(sTv.g, sTv.b) * sTrans * 0.84, 0.0, 0.78);
            water = mix(water, sUnder + scatter * 0.35, reefBlend);
          }
        }
      }

      float crowded = w0.b*.98+w1.b*.84+w2.b*.37+.077*detail;
      float cap = smoothstep(.914,1.12,crowded);
      float crest = smoothstep(.38,.74,w0.b) * smoothstep(.42,.86,top);
      float froth = crest * smoothstep(.05,.64,lace+.22*detail) * (.35+.65*fresnel);
      float remnant = w0.a*.78 + w1.a*.78 + w2.a*.43;
      float foam = sat((remnant + cap*.43 - .068)*(.021+1.47*network) +
                         cap*(.36+.42*detail+.3*spume) + .072*sat(spume*2.-.35)*network + froth*.76);
      foam = max(foam,wash);
      float wall = smoothstep(5.,58.,vRogue.z) * (1.-smoothstep(8.,93.,vRogue.w));
      if (wall > .0001) {
        vec2 sideAxis = vec2(-uWave.w,uWave.z);
        float s = dot(vWorld.xz-uWave.xy,sideAxis);
        vec2 faceUV = vec2(s, vWorld.y + uTime*8.3);
        vec2 warped = faceUV + n0*1.9 + n1*.56 + vec2(1.,4.)*sin(faceUV.y*.12+s*.17);
        float streamers = texture2D(uFoam, warped * vec2(.023,.0074)).r;
        float sprayF = texture2D(uFoam, warped*vec2(.085,.021)+uTime*vec2(.021,.047)).r;
        float falls = texture2D(uFoam, faceUV*vec2(.007,.0025)+.27).r;
        float lip = 1.-smoothstep(1.,32.,abs(vRogue.w)+7.*n0.x-14.*falls);
        float band = smoothstep(.04,.85,falls+.42*streamers);
        float wFroth = smoothstep(.21,.9,streamers*.79+sprayF*.46+falls*.41+lip*.68);
        float crown = smoothstep(61.,123.,vRogue.z);
        vec3 depths = vec3(.001,.008,.017) + vec3(.003,.052,.066)*band;
        depths += vec3(.005,.133,.143)*crown * (.22+band+.26*sprayF+.37*lip);
        water = mix(water,water*.20 + depths*(1.+uFlash*.83)*(.59+.58*shadow),wall);
        foam = mix(foam,max(wash,foam*.31+wFroth*(.19+lip*.57+.34*crown)),wall);
      }
      float diffuse = sat(dot(normal,uLight)*.58+.5);
      float aeration = (.55+.47*detail+.31*lace+.34*w2.b+.15*cap);
      vec3 bubbles = vec3(.386,.521,.69) * (.12+.374*shadow+.34*diffuse) * aeration;
      bubbles *= (.61+.39*vLight);
      bubbles += whiteFlash * uFlash * (.176+diffuse*.48);
      bubbles *= 1.-.46*shipShadow;
      float clear = 0.;
      if (any(greaterThan(uEncounter.xyz,vec3(0.)))) {
        vec2 tilt = longSlope + .19*n2 + .075*rain;
        vec2 shift = (mat3(viewMatrix)*vec3(tilt.x,0.,tilt.y)).xy*vec2(uSize.y/max(uSize.x,1.),1.);
        vec2 screen = gl_FragCoord.xy/max(uSize,vec2(1.));
        vec2 uv = screen+shift*.014;
        float mipBias = uEncounter.w;
        float waterColumn = 1.-smoothstep(3.,22.,abs(vWorld.y));
        float transmission = waterColumn*(1.-.68*fresnel)*smoothstep(.002,.23,eye.y);
        float shafts = .37+.45*vLight+.21*detail+.16*top;
        if (uEncounter.z > 0.) {
          vec2 ray = screen+shift*.0071;
          vec4 deep = textureLod(uRuins,ray,max(0.,mipBias+.87));
          vec4 soft = textureLod(uRuins,ray,max(0.,mipBias+2.75));
          vec4 halo = textureLod(uRuins,ray,max(0.,mipBias+5.05));
          clear = uEncounter.z*waterColumn*(1.-.54*fresnel)*smoothstep(.009,.26,eye.y)*soft.a;
          vec3 ruins = (.84*deep.rgb+.19*soft.rgb+.125*halo.rgb)*(.74+.37*shafts);
          water = mix(water,ruins,.912*clear);
          foam *= 1.-clear*.815*(1.-.83*wash);
        }
        if (uEncounter.x > 0.) {
          vec4 body = textureLod(uWhale,uv,max(0.,mipBias+1.56));
          vec4 soft = textureLod(uWhale,uv,max(0.,mipBias+3.44));
          vec4 halo = textureLod(uWhale,uv,max(0.,mipBias+5.74));
          vec4 wide = textureLod(uWhale,uv,max(0.,mipBias+7.19));
          float through=uEncounter.x*transmission;
          float silhouette = .73*body.a+.27*soft.a;
          vec3 glow = .18*soft.rgb+.43*halo.rgb+.35*wide.rgb;
          water *= 1.-through*(.28+.57*clear)*silhouette;
          water += through*(.045*body.rgb+.071*glow)*shafts*vec3(.85,.83,1.);
          foam *= 1.-.14*through*max(silhouette,halo.a);
        }
        if (uEncounter.y > 0.) {
          vec3 bells = textureLod(uJellies,uv,max(0.,mipBias+.55)).rgb;
          vec3 soft = textureLod(uJellies,uv,max(0.,mipBias+2.43)).rgb;
          vec3 halo = textureLod(uJellies,uv,max(0.,mipBias+4.73)).rgb;
          vec3 wide = textureLod(uJellies,uv,max(0.,mipBias+6.18)).rgb;
          water += uEncounter.y*transmission*(.167*bells+.063*soft+.42*halo+.16*wide)*shafts;
        }
      }
      water = mix(water,bubbles,foam*.93);
      if (dist < 106. && uLightsOn > 0.01) {
        float lp = lampPower();
        float glow = lamp(uDeckL - vWorld,normal,eye) + lamp(uDeckR - vWorld,normal,eye);
        glow += .58 * lamp(uStern - vWorld,normal,eye) + .29 * lamp(uCabin - vWorld,normal,eye);
        float d = length(vWorld - uStern);
        float near = exp(-d*1.17);
        water += incandescent * lp * (glow*(.87-.78*foam) + near*(.07+foam*.62));
        float beam = searchlight(vWorld);
        if (beam>.0005) {
          vec3 ray = normalize(uSearch-vWorld);
          float spot = pow(sat(dot(normal,normalize(eye+ray))),158.);
          water += searchColor * beam * (.047+.39*foam+(.101+foam*.86)*sat(dot(normal,ray))+spot*2.78);
        }
      }
      // Warm golden bridge, mountain tunnel portal & pier sodium lamp reflections across the stormy canyon river!
      if (riverMask > 0.05) {
        float bridgeGlow = lamp(vec3(-5.0, 14.8, -450.0) - vWorld, normal, eye) * 3.2
          + lamp(vec3(-22.2, 15.2, -450.0) - vWorld, normal, eye) * 2.4
          + lamp(vec3(17.0, 4.6, -182.0) - vWorld, normal, eye) * 1.8;
        water += vec3(1.0, 0.62, 0.22) * bridgeGlow * riverMask * (1.0 - 0.65 * foam);
      }
      float haze = 1.-.57*wall-.59*clear;
      stormCol = air(water,-eye,dist*haze);
    }

    // ---- A2. Crystal-Clear Calm Tropical Reef + Endless Borderless Pelagic Horizon ----
    vec3 calmCol = vec3(0.0);
    if (uStormMix < 0.998) {
      float F = dielectricFresnel(max(noV, 0.002), 1.0, 1.333).x;
      vec3 reflDir = refl;
      reflDir.y = max(abs(reflDir.y), 0.015);
      vec3 calmMirror = calmSkyRadiance(normalize(reflDir));
      // Inside the Forest River & Alpine Mirror Lake:
      // Smooth organic pine/sky reflection in daytime (ZERO periodic zebra stripes!),
      // and exact golden-hour sunset sky + blazing vertical sun column in Forest Drive mode!
      if (riverMask > 0.01) {
        float lowRefl = 1.0 - smoothstep(0.02, 0.34, reflDir.y);
        float canopyVar = texture2D(uN2, vWorld.xz * 0.012).r;
        vec3 pineShadow = mix(vec3(0.020, 0.082, 0.078), vec3(0.036, 0.125, 0.105), canopyVar);
        vec3 alpineSky = vec3(0.18, 0.42, 0.58);
        vec3 dayRiverRefl = mix(alpineSky, pineShadow, lowRefl * 0.72);
        // Exact land.glsl lake() golden-hour reflection: real sunset sky + crisp vertical molten-gold sun shimmer path!
        vec3 sunsetRefl = forestDriveSky(normalize(reflDir));
        float sunAzDiff = abs(dot(normalize(reflDir.xz + vec2(1e-5)), normalize(FD_SUN.xz)));
        float sunGlitter = pow(sat(sunAzDiff), 380.0) * smoothstep(0.0, 0.28, 1.0 - reflDir.y);
        float sunCoreCol = pow(sat(sunAzDiff), 1400.0) * (0.65 + 0.75 * texture2D(uN2, vWorld.xz * vec2(0.45, 1.1) + uTime * vec2(0.03, -0.18)).r);
        sunsetRefl += vec3(2.8, 1.75, 0.62) * sunGlitter + vec3(6.8, 4.9, 2.1) * sunCoreCol;
        vec3 targetRefl = mix(dayRiverRefl, sunsetRefl, uForestDrive);
        calmMirror = mix(calmMirror, targetRefl, riverMask * mix(0.88, 0.98, uForestDrive));
      }

      // Refracted crystal-clear Coral Canyon, Whales, Shark, Shipwreck & Island Reef!
      float refrFade = smoothstep(85.0, 320.0, dist);
      vec2 refrOff = normal.xz * (-0.042 / max(1.0 + dist * 0.032, 1.0)) * (1.0 - refrFade);
      vec2 refrUv = clamp(screenUv + refrOff, vec2(0.002), vec2(0.998));
      float refrDepth = texture2D(uRefractDepth, refrUv).r;
      vec3 refrWorld = reconstructWorldPos(refrUv, refrDepth);
      if (refrWorld.y > vWorld.y + 0.08) {
        refrUv = screenUv;
        refrDepth = texture2D(uRefractDepth, refrUv).r;
        refrWorld = reconstructWorldPos(refrUv, refrDepth);
      }
      vec3 sceneUnder = texture2D(uRefractTex, refrUv).rgb;
      float hasBottom = step(refrDepth, 0.9994);
      float waterPath = hasBottom > 0.5 ? clamp(length(refrWorld - vWorld), 0.25, 160.0) : 95.0;
      float depthHere = hasBottom > 0.5 ? clamp(vWorld.y - refrWorld.y, 0.2, 60.0) : 55.0;
      // Exact land.glsl lake() deep dark alpine water vec3(0.012, 0.064, 0.087) when in Forest Drive Sunset,
      // and rich twilight indigo-violet coastal ocean in Coastal Trail Sunset!
      vec3 sigT = mix(vec3(0.28, 0.056, 0.030), mix(vec3(0.62, 0.26, 0.34), vec3(0.95, 0.52, 0.44), uForestDrive), riverMask);
      float pathScale = mix(0.135, mix(0.34, 0.62, uForestDrive), riverMask);
      vec3 Tv = exp(-sigT * (waterPath * pathScale)) * hasBottom;
      vec3 pelagicDeep = mix(vec3(0.008, 0.105, 0.215), vec3(0.022, 0.245, 0.365), smoothstep(0.0, 0.65, noV));
      vec3 coastSeaDeep = mix(vec3(0.016, 0.036, 0.082), vec3(0.042, 0.064, 0.118), smoothstep(0.0, 0.65, noV));
      pelagicDeep = mix(pelagicDeep, coastSeaDeep, uCoastalTrail);
      vec3 riverJade = mix(vec3(0.008, 0.068, 0.058), vec3(0.018, 0.138, 0.105), smoothstep(0.0, 0.65, noV));
      vec3 lakeSunsetBase = vec3(0.008, 0.026, 0.034) * (0.75 + 0.35 * noV);
      pelagicDeep = mix(pelagicDeep, mix(riverJade, lakeSunsetBase, uForestDrive), riverMask);
      vec3 shallowScatter = mix(vec3(0.035, 0.34, 0.44), mix(vec3(0.024, 0.155, 0.112), vec3(0.015, 0.032, 0.026), uForestDrive), riverMask) * exp(-sigT * (depthHere * 0.12)) * 0.48;
      shallowScatter *= mix(1.0, 0.42, uCoastalTrail);
      float crestSSS = pow(sat(dot(-eye, normalize(-uAirSunDir + normal * 0.38))), 4.0) * smoothstep(-0.08, 0.35, vWorld.y);
      vec3 underCalm = sceneUnder * Tv * mix(mix(1.0, 0.48, uCoastalTrail), mix(0.65, 0.26, uForestDrive), riverMask) + (pelagicDeep + shallowScatter) * (1.0 - Tv) + vec3(0.06, 0.48, 0.52) * crestSSS * 0.35 * (1.0 - riverMask * 0.8) * (1.0 - uCoastalTrail * 0.6);

      // Crisp warm sunlight specular sparkles (shifts cleanly to FD_SUN in Forest Drive & COAST_SUN in Coastal Trail!)
      vec3 activeSun = normalize(mix(mix(uAirSunDir, FD_SUN, uForestDrive), COAST_SUN, uCoastalTrail));
      vec3 Hsun = normalize(eye + activeSun);
      float nh = max(dot(normal, Hsun), 0.0);
      vec3 sunGlintCol = mix(mix(vec3(1.4, 1.28, 1.05), vec3(4.2, 2.25, 0.72), uForestDrive), vec3(3.6, 2.35, 1.05), uCoastalTrail);
      float sunPowHi = mix(mix(420.0, 260.0, uForestDrive), 180.0, uCoastalTrail);
      vec3 sunGlint = sunGlintCol * (pow(nh, sunPowHi) * mix(mix(6.5, 9.5, uForestDrive), 8.2, uCoastalTrail) + pow(nh, 36.0) * mix(mix(0.38, 0.65, uForestDrive), 0.72, uCoastalTrail)) * (1.0 - refrFade * 0.35);

      // In Coastal Trail Sunset mode, add broad sparkling molten-gold sunpath shimmer across the sea (Images 5-8!)
      if (uCoastalTrail > 0.01) {
        float cAz = sat(dot(normalize(reflDir.xz + vec2(1e-5)), normalize(COAST_SUN.xz)));
        float cRipple = texture2D(uN2, vWorld.xz * vec2(0.28, 0.62) + uTime * vec2(-0.04, 0.14)).r;
        float cPath = pow(cAz, 140.0) * (0.55 + 0.90 * cRipple) * smoothstep(0.0, 0.36, 1.0 - reflDir.y);
        float cCore = pow(cAz, 640.0) * (0.70 + 0.95 * cRipple);
        sunGlint += (vec3(2.2, 1.45, 0.65) * cPath + vec3(4.8, 3.6, 1.75) * cCore) * uCoastalTrail;
      }

      float baseF = mix(F, clamp(F * 1.28 + 0.12, 0.0, 0.94), uCoastalTrail);
      float riverFres = mix(baseF, clamp(F * mix(1.18, 1.55, uForestDrive) + mix(0.08, 0.22, uForestDrive), 0.0, 0.96), riverMask);
      vec3 cWater = mix(underCalm, calmMirror, riverFres) * (1.0 - 0.55 * shipShadow) + sunGlint;

      // Warm lantern & mountain tunnel portal reflections on calm valley creek water
      if (riverMask > 0.05) {
        float cRiverLamp = lamp(vec3(-5.0, 14.8, -450.0) - vWorld, normal, eye) * 1.8
          + lamp(vec3(-22.2, 15.2, -450.0) - vWorld, normal, eye) * 1.6
          + lamp(vec3(17.0, 4.6, -182.0) - vWorld, normal, eye) * 1.2;
        cWater += vec3(1.0, 0.64, 0.24) * cRiverLamp * riverMask;
      }

      // Crisp snowy boat V-wake, waterfall rings, diver ripples & volcanic cliff/sea-stack surf foam!
      float seaStackSurf = 0.0;
      if (uCoastalTrail > 0.01 || (vWorld.x < -55.0 && vWorld.x > -280.0 && vWorld.z > -165.0 && vWorld.z < 40.0)) {
        float foamNoise = texture2D(uFoam, vWorld.xz * 0.085 + vec2(uTime * 0.04, -uTime * 0.05)).r;
        float sw = 0.5 + 0.5 * sin(uTime * 1.7 + vWorld.x * 0.18 - vWorld.z * 0.15);
        // Sea-stack whitewater surf rings (matches Images 6, 7, 8 surging foam around dark basalt stacks!)
        float dS1 = length(vWorld.xz - vec2(-148.0, -76.0));
        float dS2 = length(vWorld.xz - vec2(-172.0, -64.0));
        float dS3 = length(vWorld.xz - vec2(-128.0, -82.0));
        float dS4 = length(vWorld.xz - vec2(-196.0, -42.0));
        float ring = smoothstep(13.5, 4.2, dS1) + smoothstep(15.0, 4.8, dS2) + smoothstep(11.5, 3.6, dS3) + smoothstep(16.0, 5.2, dS4);
        // Cliff-foot foaming surf ribbon along western basalt shoreline (z ≈ -96..-124)
        float cliffBand = smoothstep(14.0, 2.0, abs(vWorld.z + 104.0 - sin(vWorld.x * 0.04) * 6.0)) * smoothstep(-60.0, -95.0, vWorld.x) * smoothstep(-230.0, -180.0, vWorld.x);
        seaStackSurf = sat((ring + cliffBand * 0.85) * (0.45 + 0.75 * foamNoise) * (0.72 + 0.28 * sw));
      }
      float cFoam = sat(wash * 0.88 + ripCurv * 0.68 + wfFoam * 0.85 + seaStackSurf * 0.92);
      vec3 cFoamCol = mix(mix(vec3(0.86, 0.94, 0.99), vec3(0.95, 0.74, 0.54), uForestDrive), vec3(0.98, 0.92, 0.88), uCoastalTrail) * (0.72 + 0.35 * sat(dot(normal, activeSun)));
      cWater = mix(cWater, cFoamCol, cFoam * 0.88);

      // Subtle warm glow on calm water if lights are manually switched on
      if (dist < 70.0 && uLightsOn > 0.01) {
        float lp = lampPower() * 0.55;
        float glow = lamp(uDeckL - vWorld,normal,eye) + lamp(uDeckR - vWorld,normal,eye) + .55 * lamp(uStern - vWorld,normal,eye);
        cWater += incandescent * lp * glow * 0.45;
      }

      // Seamless infinite horizon atmospheric fade into calmHorizonMist (ZERO edge out to 1.5km!)
      calmCol = air(cWater, -eye, dist);
    }

    aboveCol = mix(calmCol, stormCol, smoothstep(0.0, 1.0, uStormMix));
  }

  // ============================================================================
  // B. UNDERWATER VIEW: True Snell's Window + Diamond Ripples + Overhead Boat Keel!
  // ============================================================================
  vec3 underCol = vec3(0.0);
  if (uwCam > 0.001) {
    vec3 incident = -eye;
    float fl = 1.0 - smoothstep(48.0, 220.0, dist);
    // Multi-octave animated Snell surface ripples so underwater ceiling always dances with diamond sunlight!
    vec2 wRipA = texture2D(uWaterTex, vWorld.xz / 13.0 + vec2(uTime * 0.012, -uTime * 0.009)).ba;
    vec2 wRipB = texture2D(uWaterTex, vWorld.zx / 4.7 + vec2(-uTime * 0.018, uTime * 0.014) + 0.2).ba;
    vec2 uwS = (wRipA * 0.62 + wRipB * 0.44 + slope * mix(0.65, 0.85, uStormMix)) * fl;
    vec3 nUw = normalize(vec3(-uwS.x * 0.78, -1.0, -uwS.y * 0.78));

    float belowNoV = max(dot(eye, nUw), 0.001);
    vec3 belowF = dielectricFresnel(belowNoV, 1.333, 1.0);
    float insideWindow = belowF.y;
    float transmission = insideWindow * (1.0 - belowF.x);

    vec3 refrAir = refract(incident, nUw, 1.333);
    refrAir.y = max(refrAir.y, 0.02);
    vec3 skyThrough = mix(calmSkyRadiance(normalize(refrAir)) * 1.15, reflectedSky(normalize(refrAir)) * 1.85, uStormMix);

    // Forward-refracted above-water silhouettes (REAL Storm Passage boat hull overhead, seabirds, breaching whales!)
    vec2 snellUv = clamp(screenUv + nUw.xz * 0.044 * insideWindow, vec2(0.002), vec2(0.998));
    float snellDepth = texture2D(uRefractDepth, snellUv).r;
    if (snellDepth < 0.9998) {
      vec3 snellWorld = reconstructWorldPos(snellUv, snellDepth);
      if (snellWorld.y > vWorld.y + 0.12) {
        vec3 airObjCol = texture2D(uRefractTex, snellUv).rgb;
        float airMix = smoothstep(0.12, 0.48, snellWorld.y - vWorld.y);
        skyThrough = mix(skyThrough, airObjCol, airMix * 0.90);
      }
    }

    // Crisp solar Snell window sparkle
    float sd = max(dot(normalize(refrAir), mix(uSunDir, uLight, uStormMix)), 0.0);
    vec3 winGlint = mix(vec3(1.0, 0.95, 0.85), whiteFlash * (0.7 + uFlash * 1.6), uStormMix)
      * (pow(sd, 180.0) * 3.4 + pow(sd, 36.0) * 0.75) * (1.0 - 0.55 * uStormMix);
    vec3 transmitted = skyThrough + winGlint;

    // Outside critical angle (~48.6°): Total Internal Reflection (TIR) matched seamlessly to diving abyssal cyan-blue!
    vec3 tirCol = mix(vec3(0.028, 0.34, 0.46), vec3(0.008, 0.052, 0.082), uStormMix);
    vec3 c = mix(tirCol, transmitted, transmission);

    // Aerated whitewater ceiling overhead from boat wake, waterfall & breaking storm crests
    float ceilBoil = sat(wfFoam * 0.72 + (w0.a * 0.75 + w1.a * 0.65) * uStormMix * 0.85 + wake.b * 0.75);
    c = mix(c, mix(vec3(0.76, 0.98, 1.0), vec3(0.32, 0.48, 0.58) * (0.7 + uFlash), uStormMix), ceilBoil * 0.72);

    // Exact match to diving's abyssal horizon inscattering so ceiling melts seamlessly into water column (ZERO seam!)
    float uwExt = 1.0 - exp(-dist * mix(0.0185, 0.025, uStormMix));
    vec3 uwFogCol = mix(vec3(0.030, 0.36, 0.49), vec3(0.009, 0.058, 0.090), uStormMix);
    underCol = mix(c, uwFogCol, uwExt);
  }

  gl_FragColor = vec4(mix(aboveCol, underCol, uwCam), 1.0);
}
