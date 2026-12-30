uniform float uTime, uFlash, uStorm, uStormMix, uForestDrive, uCoastalTrail, uLightsOn, uCamWaveY;
uniform float uVolCloudsActive, uSkyUseCloudEnv;
uniform vec3 uLight, uAirSunDir, uSunDir, uBolt, uHull, uDeckL, uDeckR, uStern, uCabin;
uniform vec3 uSearch, uForward;
uniform vec4 uAxis;
uniform vec2 uSize;
uniform sampler2D uSky, uCloudEnvTex;

// Live panoramic 3D volumetric weather-volume cloud hemisphere sampler (ocean reflections, mirrors & Snell window!)
vec4 sampleVolCloudEnv(vec3 rd) {
  if (uVolCloudsActive < 0.5 || rd.y <= 0.002) return vec4(0.0);
  vec3 d = normalize(rd);
  float az = atan(d.x, -d.z);
  vec2 cuv = vec2(fract(az * 0.15915494309 + 0.5), sqrt(clamp(d.y, 0.0, 1.0)));
  vec4 c = texture2D(uCloudEnvTex, cuv);
  return vec4(max(c.rgb, vec3(0.0)), clamp(c.a, 0.0, 1.0));
}

vec3 applyVolCloudEnv(vec3 skyCol, vec3 rd) {
  if (uVolCloudsActive < 0.5) return skyCol;
  vec4 vc = sampleVolCloudEnv(rd);
  // Soft-shoulder compress pre-exposed HDR cloud hemisphere radiance into physical sky albedo range
  // so reflected clouds glide across calm water naturally without washing out emerald-turquoise water!
  vec3 softCloud = (vc.rgb * 0.46) / (vec3(1.0) + vc.rgb * 0.48);
  return skyCol * (1.0 - vc.a * 0.68) + softCloud * 0.78;
}
const vec3 whiteFlash = vec3(.69, .82, 1.);
const vec3 incandescent = vec3(1., .316, .041);
const vec3 searchColor = vec3(1.,.576,.235);
float sat(float x) { return clamp(x, 0., 1.); }
float sq(float x) { return x*x; }
float fifth(float x) { return x*x*x*x*x; }
// Lamp power scales smoothly: softly glowing when toggled in sunny bay, 100% authentic Storm Passage in storm.
float lampPower() {
  return uLightsOn * mix(0.24, 1.0, smoothstep(0.10, 0.58, uStormMix));
}
// A soft-edged flood mounted above the forward windows. The beam follows
// both pitch and bank. All receivers use the same world-space light.
float searchlight(vec3 pos) {
  float lp = uLightsOn * smoothstep(0.18, 0.62, uStormMix);
  if (lp < 0.001) return 0.;
  vec3 delta = pos-uSearch;
  float t = dot(delta,uForward);
  if (t<.02 || t>44.) return 0.;
  vec3 radial = delta-uForward*t;
  float q = dot(radial,radial) / sq(.235 + t*.187);
  return lp * (exp(-q*1.36)+.084*exp(-q*.177)) * (1.-smoothstep(23.,44.,t))/(1.+.0095*t*t);
}
// Approximate in-scattering at the nearest point between the camera ray
// and the beam. Stop the integration at the first opaque surface.
vec3 beamMist(vec3 ray, float distanceToSurface) {
  float lp = uLightsOn * smoothstep(0.22, 0.68, uStormMix);
  if (lp < 0.001) return vec3(0.);
  vec3 origin = cameraPosition-uSearch;
  float b = dot(ray,uForward);
  float f = dot(origin,uForward);
  float r = dot(origin,ray);
  float denom = max(.001,1.-b*b);
  float axial = clamp((f-b*r)/denom,0.,34.);
  float t = axial*b-r;
  float radius=.19+axial*.17;
  float span=min(7.,radius*inversesqrt(denom));
  if(t < -span || t > distanceToSurface+span) return vec3(0.);
  vec3 delta = origin+ray*t-uForward*axial;
  float column = exp(-1.18*dot(delta,delta)/(radius*radius));
  float fraction = smoothstep(-span,span,distanceToSurface-t)-smoothstep(-span,span,-t);
  float energy = .0075 * span * fraction * (1.+2.8*pow(sat(-b),8.));
  return lp * searchColor * (column*energy*(1.-smoothstep(16.,34.,axial))/(1.+.006*axial*axial));
}
vec2 hullSpace(vec2 world) {
  vec2 off = world - uHull.xz;
  return vec2(dot(off,uAxis.xy),dot(off,vec2(-uAxis.y,uAxis.x)));
}
float glint(vec3 ray, vec3 source, float width) {
  vec3 d = ray-source;
  return exp(-dot(d,d)*width);
}
float lightPath(vec3 ray, vec3 source) {
  return max(0.,dot(normalize(ray.xz + vec2(.0001)),normalize(source.xz)));
}
// Exact ammosu/forest-drive-bench (gpt-6.3-astra-persistent) Golden-Hour Sunset Sun, Sky & Volumetric Clouds!
// route.hpp: azimuth = -28.2 deg (left of -Z forward), altitude = +5.7 deg!
const vec3 FD_SUN = vec3(-0.4702, 0.0993, -0.8769);
// Volcanic Coastal Trail Golden Sunset over the Southwestern Sea (Images 1-8 exact sun elevation & azimuth!)
const vec3 COAST_SUN = vec3(-0.6200, 0.1450, 0.7711);

float fdSkyHash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float fdSkyNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(fdSkyHash(i), fdSkyHash(i + vec2(1.0, 0.0)), u.x),
    mix(fdSkyHash(i + vec2(0.0, 1.0)), fdSkyHash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}
float fdSkyFbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 r = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += a * fdSkyNoise(p);
    p = r * p * 2.02 + vec2(13.7, 7.1);
    a *= 0.52;
  }
  return v;
}

vec3 forestDriveMist(vec3 ray) {
  vec3 d = normalize(ray);
  float u = max(0.0, dot(d, FD_SUN));
  float a = length(d - FD_SUN);
  // Exact air.glsl golden-amber valley mist + cool blue twilight scatter (calibrated for single-gamma resolve!)
  vec3 ambient = vec3(0.14, 0.21, 0.36) * (0.67 + 0.32 * u * u);
  vec3 mist = vec3(0.76, 0.40, 0.14) * (0.36 + 0.88 * pow(u, 5.0) + 1.65 * exp(-a * 5.4));
  return ambient * 0.38 + mist * 0.68;
}

vec3 forestDriveSky(vec3 rd) {
  vec3 d = normalize(rd);
  float h = max(0.0, d.y);
  float mu = max(0.0, dot(d, FD_SUN));
  float theta = length(d - FD_SUN);

  // Clean HDR sunset sky plate calibrated for the Filmic Lens Flare compositor:
  // natural twilight gradient + clouds (luma < 3.2) and a compact HDR solar emitter (luma > 24)
  // replacing the old hardcoded painted solar afterglow blobs.
  vec3 zenith = vec3(0.042, 0.098, 0.255);
  vec3 midSky = vec3(0.185, 0.275, 0.455);
  vec3 warmBand = vec3(0.76, 0.42, 0.17);
  vec3 horizGlow = vec3(1.04, 0.58, 0.24);
  float low = 1.0 - smoothstep(0.02, 0.34, h);
  vec3 col = mix(mix(midSky, zenith, smoothstep(0.14, 0.68, h)), warmBand, clamp(low * 0.62 + pow(mu, 6.0) * 0.28, 0.0, 1.0));
  col = mix(col, horizGlow, (1.0 - smoothstep(0.0, 0.13, h)) * (0.44 + 0.46 * pow(mu, 2.2)));
  // Restrained physical forward atmospheric scatter (keeps sky below 4.0 HDR highlight extraction threshold)
  col += vec3(0.42, 0.20, 0.065) * exp(-theta * 5.2);

  // Fallback 2D sunset cumulus clouds ONLY when 3D weather-volume clouds are inactive
  if (uVolCloudsActive < 0.5 && d.y > 0.04) {
    vec2 plane = (d.xz / (d.y + 0.14)) * 1.35 + vec2(0.010 * uTime, -0.006 * uTime);
    float cBase = fdSkyFbm(plane * vec2(0.82, 1.12) + vec2(3.4, -2.2));
    float cBillow = fdSkyFbm(plane * vec2(2.10, 2.45) + vec2(cBase * 0.92, -cBase * 0.58));
    float opening = smoothstep(0.13, 0.30, theta);
    float heightEnv = smoothstep(0.08, 0.20, h) * (1.0 - smoothstep(0.54, 0.85, h));
    float rho = smoothstep(0.40, 0.68, cBase * 0.62 + cBillow * 0.52) * heightEnv * (0.22 + 0.78 * opening);
    if (rho > 0.004) {
      vec2 sunOff = FD_SUN.xz * 0.16;
      float cSun = fdSkyFbm((plane + sunOff) * vec2(0.82, 1.12) + vec2(3.4, -2.2));
      float litEdge = exp(-max(0.0, cSun - 0.34) * 4.2);
      float phase = 0.22 + 0.78 * pow(mu, 3.5) + 1.25 * pow(mu, 12.0);
      vec3 direct = vec3(3.05, 1.42, 0.56) * phase * litEdge;
      vec3 scatter = vec3(0.88, 0.34, 0.20) * (0.34 + 0.66 * phase) * (0.48 + 0.52 * litEdge);
      vec3 shade = mix(vec3(0.085, 0.095, 0.185), vec3(0.24, 0.30, 0.48), smoothstep(0.12, 0.42, h));
      vec3 cloudCol = direct * 0.72 + scatter * 0.64 + shade * (1.0 - 0.55 * litEdge);
      col = mix(col, cloudCol, clamp(rho * 0.94, 0.0, 0.96));
    }
  }

  // Compact HDR solar limb & core emitter sitting in the mountain valley V-notch (drives 4..18 HDR emitter gate!)
  float sunLimb = smoothstep(0.99820, 0.99970, mu);
  float sunDisc = smoothstep(0.99935, 0.99992, mu);
  col += vec3(7.6, 4.3, 1.5) * sunLimb + vec3(34.0, 24.5, 13.5) * sunDisc;
  return col;
}

vec3 coastalTrailMist(vec3 ray) {
  vec3 d = normalize(ray);
  float u = max(0.0, dot(d, COAST_SUN));
  float a = length(d - COAST_SUN);
  vec3 coolSky = vec3(0.32, 0.38, 0.52);
  vec3 warmGlow = vec3(0.96, 0.68, 0.38) * (0.45 + 0.85 * pow(u, 3.0) + 1.15 * exp(-a * 4.2));
  return mix(coolSky, warmGlow, clamp(0.42 + 0.55 * pow(u, 1.6), 0.0, 1.0)) * 0.78;
}

vec3 coastalTrailSky(vec3 rd) {
  vec3 d = normalize(rd);
  float h = max(0.0, d.y);
  float mu = max(0.0, dot(d, COAST_SUN));
  float theta = length(d - COAST_SUN);

  // Exact Jeju Coastal Trail Golden Sunset Palette (Images 1-8):
  // Soft periwinkle-blue upper sky -> dusty lavender-blush mid -> luminous honey-peach horizon!
  vec3 zenith = vec3(0.14, 0.25, 0.48);
  vec3 midSky = vec3(0.34, 0.42, 0.58);
  vec3 blushBand = vec3(0.84, 0.58, 0.46);
  vec3 goldHoriz = vec3(1.24, 0.86, 0.46);
  vec3 col = mix(midSky, zenith, smoothstep(0.12, 0.68, h));
  float horizW = 1.0 - smoothstep(0.0, 0.36, h);
  col = mix(col, blushBand, horizW * (0.55 + 0.35 * pow(mu, 1.5)));
  col = mix(col, goldHoriz, (1.0 - smoothstep(0.0, 0.18, h)) * (0.52 + 0.48 * pow(mu, 2.2)));

  // Soft wide golden sunset solar glow (exact luminous haze behind miscanthus plumes in Images 2, 4, 5-8!)
  col += vec3(1.28, 0.78, 0.30) * exp(-theta * 3.6) * 0.82;
  col += vec3(2.40, 1.68, 0.72) * exp(-theta * 11.5) * 0.95;

  // Fallback 2D coastal clouds ONLY when 3D weather-volume clouds are inactive
  if (uVolCloudsActive < 0.5 && d.y > 0.03) {
    vec2 plane = (d.xz / (d.y + 0.16)) * 1.15 + vec2(-0.008 * uTime, 0.006 * uTime);
    float c1 = fdSkyFbm(plane * vec2(0.85, 1.4) + vec2(-2.1, 4.7));
    float c2 = fdSkyFbm(plane * vec2(2.0, 2.6) + vec2(c1 * 0.7, -c1 * 0.5));
    float env = smoothstep(0.05, 0.22, h) * (1.0 - smoothstep(0.55, 0.88, h));
    float rho = smoothstep(0.46, 0.76, c1 * 0.65 + c2 * 0.45) * env;
    if (rho > 0.004) {
      vec3 cLit = mix(vec3(0.95, 0.62, 0.52), vec3(1.85, 1.25, 0.72), pow(mu, 2.2));
      vec3 cShade = vec3(0.32, 0.34, 0.48);
      vec3 cloudCol = mix(cShade, cLit, clamp(0.35 + 0.65 * pow(mu, 1.4) + (1.0 - c1) * 0.35, 0.0, 1.0));
      col = mix(col, cloudCol, clamp(rho * 0.78, 0.0, 0.82));
    }
  }

  float sunDisc = smoothstep(0.9988, 0.99982, mu);
  col += vec3(12.5, 9.6, 5.2) * sunDisc;
  return col;
}

// Sunny photoreal coastal ocean sky <-> Forest Drive Sunset <-> Coastal Trail Sunset <-> Storm Passage!
vec3 calmHorizonMist(vec3 ray) {
  vec3 d = normalize(ray);
  float muh = max(dot(normalize(vec3(d.x, 0.0, d.z) + vec3(1e-5)), uAirSunDir), 0.0);
  vec3 trop = vec3(0.58, 0.70, 0.82) + vec3(1.0, 0.86, 0.66) * (0.22 * pow(muh, 6.0) + 0.30 * pow(muh, 64.0));
  vec3 col = trop * 0.96;
  if (uForestDrive > 0.002) {
    col = mix(col, forestDriveMist(ray), uForestDrive);
  }
  if (uCoastalTrail > 0.002) {
    col = mix(col, coastalTrailMist(ray), uCoastalTrail);
  }
  return col;
}
vec3 calmSkyRadiance(vec3 rd) {
  vec3 d = normalize(rd);
  vec3 col = vec3(0.0);
  float presetW = clamp(uForestDrive + uCoastalTrail, 0.0, 1.0);
  if (presetW < 0.998) {
    float h = max(0.0, d.y);
    float sunDot = max(dot(d, uAirSunDir), 0.0);
    // Airy photoreal coastal daylight sky (photoreal-water.js: luminous pale-cerulean horizon -> deep sky zenith)
    vec3 zenith = vec3(0.11, 0.27, 0.62);
    vec3 hor = vec3(0.64, 0.76, 0.88);
    vec3 trop = mix(hor, zenith, pow(clamp(h, 0.0, 1.0), 0.44));
    if (uVolCloudsActive < 0.5) {
      float a = atan(d.x, -d.z);
      float lift = min(0.95, 2.1 * h / (1.0 + 1.4 * h));
      vec2 cuv = vec2(fract(a * 0.15915494 + uTime * 0.0022) * 0.90 + 0.05, 0.06 + lift * 0.82);
      float cTex = texture2D(uSky, cuv).g;
      float cloudMask = smoothstep(0.42, 0.82, cTex) * smoothstep(0.06, 0.26, h) * (1.0 - smoothstep(0.68, 0.96, h));
      vec3 cloudCol = mix(vec3(0.74, 0.83, 0.92), vec3(1.04, 0.98, 0.90), 0.45 + 0.55 * pow(sunDot, 2.5));
      trop = mix(trop, cloudCol, cloudMask * 0.26);
    }
    trop += vec3(1.0, 0.86, 0.66) * (0.22 * pow(sunDot, 6.0) + 0.34 * pow(sunDot, 64.0) + 1.85 * pow(sunDot, 1600.0));
    trop += vec3(1.0, 0.90, 0.74) * 16.0 * smoothstep(0.99965, 0.99994, sunDot);
    col = trop;
  }
  if (uForestDrive > 0.002) {
    col = mix(col, forestDriveSky(d), uForestDrive);
  }
  if (uCoastalTrail > 0.002) {
    col = mix(col, coastalTrailSky(d), uCoastalTrail);
  }
  return col;
}
vec3 stormMist(vec3 ray) {
  float cloud = pow(lightPath(ray,uLight), 12.);
  return vec3(.036,.06,.096) + cloud * vec3(.089,.117,.158) +
         uFlash * whiteFlash * (.054 + pow(lightPath(ray,uBolt),50.)*.189);
}
vec3 mist(vec3 ray) {
  return mix(calmHorizonMist(ray), stormMist(ray), uStormMix);
}
vec3 air(vec3 color, vec3 ray, float d) {
  float density = mix(0.00175, 0.0026 + 0.001 * uStorm, uStormMix);
  return mix(color, mist(ray), 1.-exp(-max(0., d - 14.) * density)) + beamMist(ray,d);
}
