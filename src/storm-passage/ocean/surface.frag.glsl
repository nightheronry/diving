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
// Unified Diving World Refraction, Interactive Ripples & Photoreal Clearwater Optics Uniforms (<=16 fragment samplers!)
uniform sampler2D uRefractTex, uRefractDepth, uRippleTex;
uniform sampler2D uPhotoSurf, uPhotoCaus, uPhotoPeb;
uniform vec2 uRippleCenter, uPhotoCausShift;
uniform float uRippleSize, uPhotoRes;
uniform mat4 uInvProjMatrix, uCameraWorldMatrix;

// Cubic B-spline filtering in 4 bilinear taps (photoreal-water.js): C2-smooth wave slopes & zero tile-edge seams!
vec4 texBS(sampler2D t, vec2 uv, float res) {
  vec2 p = uv * res - 0.5;
  vec2 f = fract(p);
  p = floor(p);
  vec2 f2 = f * f;
  vec2 f3 = f2 * f;
  vec2 w0 = (-f3 + 3.0 * f2 - 3.0 * f + 1.0) / 6.0;
  vec2 w1 = (3.0 * f3 - 6.0 * f2 + 4.0) / 6.0;
  vec2 w2 = (-3.0 * f3 + 3.0 * f2 + 3.0 * f + 1.0) / 6.0;
  vec2 w3 = f3 / 6.0;
  vec2 g0 = w0 + w1;
  vec2 g1 = w2 + w3;
  vec2 h0 = (w1 / g0 - 0.5 + p) / res;
  vec2 h1 = (w3 / g1 + 1.5 + p) / res;
  float lod = clamp(log2(max(max(length(dFdx(uv)), length(dFdy(uv))) * res, 1e-4)), 0.0, 5.5);
  return (textureLod(t, vec2(h0.x, h0.y), lod) * g0.x + textureLod(t, vec2(h1.x, h0.y), lod) * g1.x) * g0.y
       + (textureLod(t, vec2(h0.x, h1.y), lod) * g0.x + textureLod(t, vec2(h1.x, h1.y), lod) * g1.x) * g1.y;
}

// Anti-tiled dual-octave submerged coastal pebbles + coarse luminance relief (photoreal-water.js)
vec3 samplePhotoPebbles(vec2 x, float sc, out float hgt) {
  vec2 uv = x / (vec2(0.78, 0.78) * sc);
  float footprint = max(length(dFdx(uv)), length(dFdy(uv)));
  float lod = clamp(log2(max(footprint * 1024.0, 1e-4)), 0.0, 7.5);
  float k = fdSkyNoise(x * 0.85);
  float l = k * 8.0;
  float ia = floor(l);
  float f = fract(l);
  vec2 oa = sin(vec2(3.0, 7.0) * ia);
  vec2 ob = sin(vec2(3.0, 7.0) * (ia + 1.0));
  vec3 a = textureLod(uPhotoPeb, uv + oa, lod).rgb;
  vec3 b = textureLod(uPhotoPeb, uv + ob, lod).rgb;
  float s = dot(a - b, vec3(1.0));
  float m = smoothstep(0.2, 0.8, f - 0.1 * s);
  vec3 ca = textureLod(uPhotoPeb, uv + oa, min(lod + 2.6, 8.0)).rgb;
  vec3 cb = textureLod(uPhotoPeb, uv + ob, min(lod + 2.6, 8.0)).rgb;
  hgt = dot(mix(ca, cb, m), vec3(0.3, 0.55, 0.15));
  return mix(a, b, m);
}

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
  vec3 reflOut = mix(bounce * (1.+uFlash*.8),base,h) * (.59 + pattern*.91);
  if (uVolCloudsActive > 0.5 && r.y > 0.002) {
    vec3 stormVault = mix(bounce * (1. + uFlash * .8), base, h);
    reflOut = applyVolCloudEnv(stormVault, r);
  }
  return reflOut;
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

  // Interactive diver/whale surface ripples near the coastal reef bay (also captures Laplacian for caustic lensing!)
  vec2 ripSlope = vec2(0.0);
  float ripCurv = 0.0;
  float ripLap = 0.0;
  vec2 ruv = (vWater.xy - uRippleCenter) / max(uRippleSize, 1.0) + 0.5;
  if (ruv.x > 0.02 && ruv.x < 0.98 && ruv.y > 0.02 && ruv.y < 0.98) {
    vec4 rInfo = texture2D(uRippleTex, ruv);
    vec2 rEdge = min(ruv, 1.0 - ruv);
    float rMask = smoothstep(0.02, 0.10, min(rEdge.x, rEdge.y)) * (1.0 - smoothstep(65.0, 140.0, dist));
    ripSlope = clamp(rInfo.gb, vec2(-1.2), vec2(1.2)) * 0.95 * rMask;
    ripCurv = clamp(-rInfo.a * 0.35 + length(ripSlope) * 0.85, 0.0, 1.4) * rMask;
    ripLap = clamp(rInfo.a, -6.0, 6.0) * rMask;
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

  // Exclusive above-water handoff to the West River-Mouth Finite-Volume Sandy Beach Solver:
  // Inside the active beach surf core (where beachWaterDomain == 1.0), discard oceanMesh so
  // shallow-water breakers, troughs, thin swash films & boulder impacts render with zero z-fighting!
  if (uwCam < 0.25) {
    vec2 bRelF = vWorld.xz - vec2(-19.5, -122.0);
    float bUF = bRelF.x * 0.156434 + bRelF.y * 0.987688;
    float bVF = -bRelF.x * 0.987688 + bRelF.y * 0.156434;
    if (bUF > -13.0 && bUF < 27.5 && bVF > -18.5 && bVF < 24.0) discard;
  }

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

    // ---- A2. Photorealistic Clearwater Ocean (Gravity-Capillary B-Spline FFT + Dispersive RGB Caustics + LEAN Beckmann Sun Glints!) ----
    vec3 calmCol = vec3(0.0);
    if (uStormMix < 0.998) {
      const float PI_C = 3.14159265359;
      const float IOR_W = 1.3335;
      const float PHOTO_L = 4.6;
      const mat2 PM1  = mat2(0.8, -0.6, 0.6, 0.8);
      const mat2 PM1T = mat2(0.8,  0.6, -0.6, 0.8);
      const mat2 PM2  = mat2(0.28, 0.96, -0.96, 0.28);
      const mat2 PM2T = mat2(0.28, -0.96, 0.96, 0.28);

      // 1. 3-band rotated cubic B-spline gravity-capillary surface slopes + exact mip-derived LEAN variance!
      vec2 pXZ = vWorld.xz;
      vec4 pA = texBS(uPhotoSurf, pXZ / PHOTO_L, uPhotoRes);
      vec4 pB = texBS(uPhotoSurf, (PM1 * pXZ) / (PHOTO_L * 0.41) + 0.37, uPhotoRes);
      vec4 pC = texture2D(uPhotoSurf, (PM2 * pXZ) / (PHOTO_L * 0.13) + 0.71);
      vec2 photoSlope = pA.yz + 0.10 * (PM1T * pB.yz) + 0.13 * exp(-dist * 0.12) * (PM2T * pC.yz);
      // Hardware-mipped 2nd moment minus squared mean = exact sub-pixel slope variance (zero aliasing at any distance!)
      vec4 pAMip = texture2D(uPhotoSurf, pXZ / PHOTO_L);
      vec4 pBMip = texture2D(uPhotoSurf, (PM1 * pXZ) / (PHOTO_L * 0.41) + 0.37);
      float photoVar = max(pAMip.w - dot(pAMip.yz, pAMip.yz), 0.0)
                     + 0.01 * max(pBMip.w - dot(pBMip.yz, pBMip.yz), 0.0);

      // Blend photoreal C2 cubic B-spline gravity-capillary facets (0..40m) with smooth 3D ocean swells (mid/far field)
      // Note: photoSlope = (+dh/dx, +dh/dz) whereas n0/n1/n2/ripSlope = (-dh/dx, -dh/dz), so subtract n0/n1/n2 to align signs!
      float calmCapW = mix(1.0, mix(0.62, 0.32, uForestDrive), riverMask);
      float farSwell = smoothstep(26.0, 96.0, dist);
      vec2 macroSwell = (
        n0 * mix(0.15, 0.46, farSwell) +
        n1 * mix(0.11, 0.36, farSwell) +
        n2 * (0.15 * smoothstep(58.0, 145.0, dist))
      ) * riverCalm;
      vec2 calmSlope = photoSlope * (1.20 * calmCapW) - macroSwell - ripSlope * 0.88 - churn * (n1 * 0.35 + n2 * 0.55);
      vec3 calmN = normalize(vec3(-calmSlope.x, 1.0, -calmSlope.y));
      float cNoV = dot(calmN, eye);
      if (cNoV < 0.02) {
        calmN = normalize(calmN + eye * (0.02 - cNoV));
        cNoV = max(dot(calmN, eye), 0.02);
      }

      float F = dielectricFresnel(cNoV, 1.0, IOR_W).x;
      // Gently pre-filter mirror normal with distance so far reflections stay silky liquid glass without speckle!
      vec3 reflN = normalize(mix(calmN, vec3(0.0, 1.0, 0.0), smoothstep(16.0, 90.0, dist) * 0.36 * (1.0 - riverMask)));
      vec3 reflDir = reflect(-eye, reflN);
      reflDir.y = max(abs(reflDir.y), 0.012);
      vec3 normRefl = normalize(reflDir);
      vec3 calmMirror = applyVolCloudEnv(calmSkyRadiance(normRefl), normRefl) * mix(0.84, 1.0, clamp(uForestDrive + uCoastalTrail, 0.0, 1.0));

      // Inside the Forest River & Alpine Mirror Lake:
      // Smooth organic pine/sky reflection in daytime, exact golden-hour sunset sky + blazing vertical sun column in Forest Drive!
      if (riverMask > 0.01) {
        float lowRefl = 1.0 - smoothstep(0.02, 0.34, reflDir.y);
        float canopyVar = texture2D(uN2, vWorld.xz * 0.012).r;
        vec3 pineShadow = mix(vec3(0.020, 0.082, 0.078), vec3(0.036, 0.125, 0.105), canopyVar);
        vec3 alpineSky = applyVolCloudEnv(vec3(0.24, 0.48, 0.64), normRefl);
        vec3 dayRiverRefl = mix(alpineSky, pineShadow, lowRefl * 0.70);
        vec3 sunsetRefl = applyVolCloudEnv(forestDriveSky(normRefl), normRefl);
        float sunAzDiff = abs(dot(normalize(reflDir.xz + vec2(1e-5)), normalize(FD_SUN.xz)));
        float sunGlitter = pow(sat(sunAzDiff), 380.0) * smoothstep(0.0, 0.28, 1.0 - reflDir.y);
        float sunCoreCol = pow(sat(sunAzDiff), 1400.0) * (0.65 + 0.75 * texture2D(uN2, vWorld.xz * vec2(0.45, 1.1) + uTime * vec2(0.03, -0.18)).r);
        sunsetRefl += vec3(2.8, 1.75, 0.62) * sunGlitter + vec3(6.8, 4.9, 2.1) * sunCoreCol;
        vec3 targetRefl = mix(dayRiverRefl, sunsetRefl, uForestDrive);
        calmMirror = mix(calmMirror, targetRefl, riverMask * mix(0.86, 0.98, uForestDrive));
      }

      // 2. Chromatic 3-Channel Refracted Underwater Scene + Photoreal Submerged Pebbles & Dispersive RGB Caustics!
      vec3 activeSun = normalize(mix(mix(uAirSunDir, FD_SUN, uForestDrive), COAST_SUN, uCoastalTrail));
      vec3 sunRad = mix(
        mix(vec3(1.0, 0.90, 0.74) * 6.0, vec3(1.65, 0.92, 0.34) * 5.2, uForestDrive),
        vec3(1.45, 0.96, 0.44) * 5.6,
        uCoastalTrail
      );
      vec3 tr = refract(-eye, calmN, 1.0 / IOR_W);
      vec3 sunT = refract(-activeSun, vec3(0.0, 1.0, 0.0), 1.0 / IOR_W);
      float sunTy = max(-sunT.y, 0.22);
      float Ts = 1.0 - dielectricFresnel(max(activeSun.y, 0.06), 1.0, IOR_W).x;

      float refrFade = smoothstep(95.0, 360.0, dist);
      vec2 refrBaseOff = calmN.xz * (-0.048 / max(1.0 + dist * 0.028, 1.0)) * (1.0 - refrFade);
      vec2 refrUv = clamp(screenUv + refrBaseOff, vec2(0.002), vec2(0.998));
      float refrDepth = texture2D(uRefractDepth, refrUv).r;
      vec3 refrWorld = reconstructWorldPos(refrUv, refrDepth);
      if (refrWorld.y > vWorld.y + 0.08) {
        refrUv = screenUv;
        refrDepth = texture2D(uRefractDepth, refrUv).r;
        refrWorld = reconstructWorldPos(refrUv, refrDepth);
        refrBaseOff = vec2(0.0);
      }
      // Subtle glass-water chromatic dispersion on refracted underwater silhouettes
      vec2 refrUvR = clamp(screenUv + refrBaseOff * 0.965, vec2(0.002), vec2(0.998));
      vec2 refrUvB = clamp(screenUv + refrBaseOff * 1.045, vec2(0.002), vec2(0.998));
      vec3 sceneUnder = vec3(
        texture2D(uRefractTex, refrUvR).r,
        texture2D(uRefractTex, refrUv).g,
        texture2D(uRefractTex, refrUvB).b
      );
      float hasBottom = step(refrDepth, 0.9994);
      float waterPath = hasBottom > 0.5 ? clamp(length(refrWorld - vWorld), 0.25, 160.0) : 95.0;
      float depthHere = hasBottom > 0.5 ? clamp(vWorld.y - refrWorld.y, 0.2, 60.0) : 55.0;

      // Exact photoreal-water.js Mediterranean crystal emerald-turquoise absorption & scattering coefficients!
      vec3 photoSigA = vec3(0.40, 0.074, 0.088);
      vec3 photoSigS = vec3(0.028, 0.052, 0.068);
      vec3 photoSigT = photoSigA + photoSigS;
      vec3 sigT = mix(photoSigT, mix(vec3(0.62, 0.26, 0.34), vec3(0.95, 0.52, 0.44), uForestDrive), riverMask);

      // True 1:1 physical optical depth in shallow coastal water (<2.0m), crystal-clear over mid-reef (<11m)
      // for submerged pebbles, coral crowns & electric chromatic caustics, and natural abyssal extinction past 11m!
      float deepExtra = max(0.0, depthHere - 11.0) * 0.38;
      float optPath = (waterPath < 1.85 ? waterPath : (1.85 + (waterPath - 1.85) * 0.145)) + deepExtra;
      float optDepth = (depthHere < 1.55 ? depthHere : (1.55 + (depthHere - 1.55) * 0.125)) + deepExtra * 0.55;
      float lapLens = clamp(1.0 / (1.0 + 0.12 * optDepth * ripLap), 0.45, 3.0);

      vec3 underSurface = sceneUnder;
      float causEnv = (1.0 - refrFade) * (1.0 - uForestDrive * 0.78) * (1.0 - uCoastalTrail * 0.55) * (1.0 - riverMask * 0.45);
      if (hasBottom > 0.5 && causEnv > 0.005) {
        vec2 bedXZ = refrWorld.xz;
        // Shallow & coastal shoals (<16m): blend authentic photoreal dark-emerald coastal pebbles, cobbles & sand ripples!
        float shallowMask = (1.0 - smoothstep(4.5, 16.5, depthHere)) * (1.0 - smoothstep(42.0, 105.0, dist)) * (1.0 - riverMask * 0.65);
        if (shallowMask > 0.01) {
          float hgt1 = 0.35;
          float hgt2 = 0.35;
          vec3 pf = samplePhotoPebbles(bedXZ, 1.0, hgt1);
          vec3 pc = samplePhotoPebbles(bedXZ.yx * vec2(-1.0, 1.0) + 5.3, 1.7, hgt2);
          float coarse = smoothstep(0.45, 0.62, fdSkyFbm(bedXZ * 0.21 + 40.0));
          vec3 alb = mix(pf, pc, coarse);
          float hgt = mix(hgt1, hgt2, coarse);
          float zN = fdSkyFbm(bedXZ * 0.16 + 3.0) + 0.10 * (fdSkyNoise(bedXZ * 2.5) - 0.5);
          float sandM = smoothstep(hgt + 0.02, hgt + 0.16, (zN - 0.46) * 1.6);
          float marks = 0.5 + 0.5 * sin(dot(bedXZ, vec2(0.93, 0.37)) * 16.0 + 3.0 * fdSkyNoise(bedXZ * 0.8));
          vec3 sandCol = vec3(0.56, 0.51, 0.41) * (0.82 + 0.22 * fdSkyNoise(bedXZ * 40.0) + 0.10 * marks);
          sandCol = sandCol * sandCol * 1.35;
          alb = mix(alb, sandCol, sandM);
          hgt = mix(hgt, 0.42 + 0.05 * marks, sandM);
          alb = mix(vec3(dot(alb, vec3(0.3, 0.55, 0.15))), alb, 0.82) * vec3(1.06, 1.0, 0.88);
          float big = fdSkyNoise(bedXZ * 0.45) * 0.65 + fdSkyNoise(bedXZ * 1.3 + 3.1) * 0.35;
          float weed = smoothstep(0.55, 0.85, fdSkyNoise(bedXZ * 0.32 + 11.0));
          alb *= mix(0.58, 1.18, big);
          alb = mix(alb, alb * vec3(0.50, 0.58, 0.38), weed * 0.72);
          // Rich dark-stone albedo calibrated for high-contrast electric caustic webs (exact photoreal-water.js!)
          alb = mix(vec3(0.24, 0.23, 0.22), pow(max(alb, vec3(0.001)), vec3(1.28)), 0.76) * 0.44;

          // Exact photoreal-water.js pebble bed irradiance with razor-sharp relief-shifted 3-IOR chromatic caustics!
          vec2 cuvP = (bedXZ - uPhotoCausShift + sunT.xz / sunTy * (hgt - 0.35) * 0.05) / PHOTO_L;
          vec3 causP = texture2D(uPhotoCaus, cuvP, 0.65).rgb * lapLens;
          float aoP = mix(0.56, 1.0, smoothstep(0.08, 0.42, hgt));
          vec3 EsunP = sunRad * 1.16 * Ts * exp(-photoSigT * (optDepth * 0.64) / sunTy) * causP * sunTy * mix(0.78, 1.0, aoP);
          vec3 skyIrrP = vec3(0.62, 0.70, 0.78) * PI_C * 0.20;
          vec3 EskyP = skyIrrP * exp(-(photoSigA + 0.4 * photoSigS) * optDepth * 1.25) * aoP;
          vec3 Lpeb = (alb / PI_C) * (EsunP + EskyP);

          // Blend cleanly onto bare sandy/rocky shallow shelves while preserving vibrant 3D corals, fish & whales
          float satS = max(sceneUnder.r, max(sceneUnder.g, sceneUnder.b)) - min(sceneUnder.r, min(sceneUnder.g, sceneUnder.b));
          float bedBlend = shallowMask * (0.78 + 0.20 * (1.0 - smoothstep(0.16, 0.38, satS)));
          underSurface = mix(sceneUnder * 0.66, Lpeb, bedBlend);
        } else {
          // Deepen mid-reef background slightly so electric chromatic caustics pop vibrantly!
          underSurface = sceneUnder * mix(0.74, 1.0, clamp(uForestDrive + uCoastalTrail + riverMask, 0.0, 1.0));
        }

        // Electric 1024^2 Chromatic RGB Caustic network projected razor-sharp over ALL visible reefs, coral canyon & seabed!
        vec2 cuvFine = (bedXZ - uPhotoCausShift) / PHOTO_L;
        vec2 cuvWide = (PM1 * (bedXZ - uPhotoCausShift)) / (PHOTO_L * 2.15);
        vec3 causFine = texture2D(uPhotoCaus, cuvFine, 0.65).rgb;
        vec3 causWide = texture2D(uPhotoCaus, cuvWide, 0.85).rgb;
        vec3 causNet = mix(causFine, causFine * 0.68 + causWide * 0.42, smoothstep(4.5, 16.0, depthHere)) * lapLens;
        float reefCausW = (1.0 - shallowMask * 0.82) * causEnv;
        vec3 causE = causNet * (sunRad * 0.085) * Ts * exp(-photoSigT * (optDepth * 0.55) / sunTy) * sunTy;
        underSurface += max(underSurface, vec3(0.055, 0.080, 0.078)) * causE * reefCausW;
      }

      // Beer-Lambert transmission + Henyey-Greenstein g=0.8 deep-emerald water-column volume inscattering!
      vec3 Tv = exp(-sigT * mix(optPath, waterPath * mix(0.34, 0.62, uForestDrive), riverMask)) * hasBottom;
      float cosS = dot(sunT, -tr);
      const float hgG = 0.80;
      float ph = (1.0 - hgG * hgG) / (4.0 * PI_C * pow(max(1.0 + hgG * hgG - 2.0 * hgG * cosS, 0.04), 1.5));
      vec3 skyIrr = vec3(0.56, 0.66, 0.76) * PI_C * 0.18;
      vec3 Lmid = sunRad * Ts * exp(-photoSigT * optDepth * 0.52 / sunTy) * (ph + 0.022)
                + skyIrr * exp(-photoSigA * optDepth * 0.62) / (4.0 * PI_C);
      vec3 photoInscatter = (photoSigS / photoSigT) * Lmid * (1.0 - Tv) * 1.62;

      vec3 coastSeaDeep = mix(vec3(0.016, 0.036, 0.082), vec3(0.042, 0.064, 0.118), smoothstep(0.0, 0.65, cNoV));
      vec3 riverJade = mix(vec3(0.008, 0.068, 0.058), vec3(0.018, 0.138, 0.105), smoothstep(0.0, 0.65, cNoV));
      vec3 lakeSunsetBase = vec3(0.008, 0.026, 0.034) * (0.75 + 0.35 * cNoV);
      vec3 deepInscatter = mix(photoInscatter, coastSeaDeep * (1.0 - Tv), uCoastalTrail);
      deepInscatter = mix(deepInscatter, mix(riverJade, lakeSunsetBase, uForestDrive) * (1.0 - Tv), riverMask);

      float crestSSS = pow(sat(dot(-eye, normalize(-activeSun + calmN * 0.38))), 4.0) * smoothstep(-0.08, 0.35, vWorld.y);
      vec3 underCalm = underSurface * Tv * mix(mix(1.0, 0.52, uCoastalTrail), mix(0.65, 0.26, uForestDrive), riverMask)
                     + deepInscatter
                     + vec3(0.03, 0.34, 0.32) * crestSSS * 0.20 * (1.0 - riverMask * 0.8) * (1.0 - uCoastalTrail * 0.6);

      // 3-layer sunlit suspended water-column specks giving crisp 3D water volume (photoreal-water.js!)
      if (dist < 28.0 && riverMask < 0.5 && uCoastalTrail < 0.5 && uForestDrive < 0.5) {
        float speckFade = 1.0 - smoothstep(14.0, 28.0, dist);
        for (int k = 0; k < 3; k++) {
          float dz = 0.22 + 0.38 * float(k);
          float tt = dz / max(-tr.y, 0.06);
          vec2 q = (pXZ + tr.xz * tt) * 44.0 + vec2(uTime * (0.05 + 0.03 * float(k)), uTime * 0.02) + float(k) * 17.0;
          vec2 id = floor(q);
          vec2 f = fract(q) - 0.5;
          float r = fdSkyHash(id + float(k) * 13.1);
          vec2 of = vec2(fdSkyHash(id + 3.1), fdSkyHash(id + 7.7)) - 0.5;
          float fw = fwidth(q.x) + fwidth(q.y);
          float dotP = smoothstep(0.10 + fw, 0.0, length(f - of * 0.6)) * step(0.988, r) * step(tt, waterPath);
          float fade = exp(-photoSigT.g * tt * 2.0) * smoothstep(1.2, 0.3, fw) * speckFade;
          underCalm += dotP * fade * sunRad * Ts * 0.018 * mix(vec3(0.9, 1.0, 0.95), vec3(0.4, 0.35, 0.3), step(0.992, r));
        }
      }

      // 3. Razor-Sharp LEAN Slope-Variance Beckmann Sun Glints (safely capped below RGBA16F max so ZERO NaN/Inf!)
      float a2 = clamp(0.00018 + 1.25 * photoVar + mix(0.0, 0.0007, uForestDrive), 0.00018, 0.085);
      vec3 Hsun = normalize(eye + activeSun);
      float nh = max(dot(calmN, Hsun), 0.0);
      float nl = max(dot(calmN, activeSun), 0.0);
      float c2 = max(nh * nh, 1e-4);
      float tan2 = (1.0 - c2) / c2;
      float D = exp(-tan2 / a2) / (PI_C * a2 * c2 * c2);
      float Vis = 0.5 / (nl * sqrt(cNoV * cNoV * (1.0 - a2) + a2) + cNoV * sqrt(nl * nl * (1.0 - a2) + a2) + 1e-5);
      float Fh = dielectricFresnel(max(dot(Hsun, eye), 0.0), 1.0, IOR_W).x;
      // Cap at 68.0 (~400 HDR linear -> blazing pure-white diamond glint + clean prismatic FFT glare, never HalfFloat Inf!)
      vec3 sunGlint = sunRad * min(D * Vis * Fh * nl, 68.0);

      // In Coastal Trail Sunset mode, keep broad sparkling molten-gold sunpath shimmer across the sea
      if (uCoastalTrail > 0.01) {
        float cAz = sat(dot(normalize(reflDir.xz + vec2(1e-5)), normalize(COAST_SUN.xz)));
        float cRipple = texture2D(uN2, vWorld.xz * vec2(0.28, 0.62) + uTime * vec2(-0.04, 0.14)).r;
        float cPath = pow(cAz, 140.0) * (0.55 + 0.90 * cRipple) * smoothstep(0.0, 0.36, 1.0 - reflDir.y);
        float cCore = pow(cAz, 640.0) * (0.70 + 0.95 * cRipple);
        sunGlint += (vec3(2.2, 1.45, 0.65) * cPath + vec3(4.8, 3.6, 1.75) * cCore) * uCoastalTrail;
      }

      // Preserve 100% pure glass dielectric Fresnel in close crystal shallows, while lifting mid/far steep-angle sheen!
      float farSheen = smoothstep(14.0, 58.0, dist) * 0.036;
      float effF = clamp(F + (1.0 - F) * (farSheen + 0.22 * photoVar * smoothstep(12.0, 48.0, dist)), 0.0, 0.98);
      float baseF = mix(effF, clamp(effF * 1.32 + 0.15, 0.0, 0.95), uCoastalTrail);
      float riverFres = mix(baseF, clamp(effF * mix(1.18, 1.55, uForestDrive) + mix(0.08, 0.22, uForestDrive), 0.0, 0.96), riverMask);
      float swellShade = 0.94 + 0.10 * sat(dot(calmN, activeSun));
      vec3 cWater = mix(underCalm * swellShade, calmMirror, riverFres) * (1.0 - 0.55 * shipShadow) + sunGlint;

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
    // Multi-octave animated Snell surface ripples from live gravity-capillary FFT + JONSWAP ripples (zero extra texture unit!)
    vec2 wRipA = texture2D(uPhotoSurf, vWorld.xz / 4.6).yz * 1.35;
    vec2 wRipB = (texture2D(uN2, vWorld.zx / 5.97 + vec2(-uTime * 0.018, uTime * 0.014) + 0.2).rg - 0.5) * 1.45;
    vec2 uwS = (wRipA * 0.62 + wRipB * 0.44 + slope * mix(0.65, 0.85, uStormMix)) * fl;
    vec3 nUw = normalize(vec3(-uwS.x * 0.78, -1.0, -uwS.y * 0.78));

    float belowNoV = max(dot(eye, nUw), 0.001);
    vec3 belowF = dielectricFresnel(belowNoV, 1.333, 1.0);
    float insideWindow = belowF.y;
    float transmission = insideWindow * (1.0 - belowF.x);

    vec3 refrAir = refract(incident, nUw, 1.333);
    refrAir.y = max(refrAir.y, 0.02);
    vec3 normRefrAir = normalize(refrAir);
    vec3 skyThrough = mix(
      applyVolCloudEnv(calmSkyRadiance(normRefrAir), normRefrAir) * 1.15,
      reflectedSky(normRefrAir) * 1.85,
      uStormMix
    );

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

  vec3 outCol = mix(aboveCol, underCol, uwCam);
  gl_FragColor = vec4(clamp(max(outCol, vec3(0.0)), vec3(0.0), vec3(480.0)), 1.0);
}
