uniform float uTime, uFlash, uStorm, uStormMix, uLightsOn, uCamWaveY;
uniform vec3 uLight, uAirSunDir, uSunDir, uBolt, uHull, uDeckL, uDeckR, uStern, uCabin;
uniform vec3 uSearch, uForward;
uniform vec4 uAxis;
uniform vec2 uSize;
uniform sampler2D uSky;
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
// Sunny tropical ocean sky & horizon radiance (used when uStormMix < 1.0 so sea, sky & boat match seamlessly!)
vec3 calmHorizonMist(vec3 ray) {
  float sunAz = pow(lightPath(ray, uAirSunDir), 5.0);
  return mix(vec3(0.26, 0.56, 0.80), vec3(0.58, 0.78, 0.90), sunAz * 0.52);
}
vec3 calmSkyRadiance(vec3 rd) {
  vec3 d = normalize(rd);
  float h = max(0.0, d.y);
  vec3 zenith = vec3(0.045, 0.24, 0.56);
  vec3 midSky = vec3(0.16, 0.48, 0.78);
  vec3 horiz  = calmHorizonMist(d);
  vec3 col = mix(horiz, midSky, smoothstep(0.0, 0.22, h));
  col = mix(col, zenith, smoothstep(0.18, 0.82, h));
  // Soft sunlit tropical cumulus wisps using sky.jpg luminance
  float a = atan(d.x, -d.z);
  float lift = min(0.95, 2.1 * h / (1.0 + 1.4 * h));
  vec2 cuv = vec2(fract(a * 0.15915494 + uTime * 0.0025) * 0.90 + 0.05, 0.06 + lift * 0.82);
  float cTex = texture2D(uSky, cuv).g;
  float cloudMask = smoothstep(0.32, 0.76, cTex) * smoothstep(0.03, 0.20, h) * (1.0 - smoothstep(0.68, 0.96, h));
  float sunDot = max(dot(d, uAirSunDir), 0.0);
  vec3 cloudCol = mix(vec3(0.62, 0.76, 0.88), vec3(1.06, 0.99, 0.90), 0.45 + 0.55 * pow(sunDot, 2.5));
  col = mix(col, cloudCol, cloudMask * 0.48);
  // Warm sunlit haze & crisp solar disc
  col += vec3(1.15, 0.86, 0.52) * pow(sunDot, 10.0) * 0.34;
  col += vec3(2.4, 2.05, 1.55) * pow(sunDot, 220.0) * 1.15;
  col += vec3(4.2, 3.8, 3.0) * smoothstep(0.9993, 0.99992, sunDot);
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
  float density = mix(0.00105, 0.0026 + 0.001 * uStorm, uStormMix);
  return mix(color, mist(ray), 1.-exp(-max(0., d - 13.) * density)) + beamMist(ray,d);
}
