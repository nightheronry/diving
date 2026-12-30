varying vec3 vRay;
void main() {
  vec3 d = normalize(vRay);
  float uwCam = 1.0 - smoothstep(uCamWaveY - 0.14, uCamWaveY + 0.14, cameraPosition.y);

  // ---- 1. Above-Water Unified Sky (Sunny Tropical <-> 100% Authentic Storm Passage!) ----
  vec3 airCol = vec3(0.0);
  if (uwCam < 0.999) {
    vec3 stormSky = vec3(0.0);
    if (uStormMix > 0.002) {
      float h = max(0.,d.y);
      float opening = glint(d,uLight,28.);
      float away = 1.-smoothstep(.16,.88,dot(d,uLight));
      float source = glint(d,uBolt,34.);
      float core = glint(d,uBolt,992.);
      if (uVolCloudsActive > 0.5) {
        // Clean physical brooding storm vault behind 3D weather-volume cumulonimbus clouds
        vec3 zenithVault = vec3(.011,.021,.036);
        vec3 horizVault = vec3(.048,.076,.116);
        vec3 color = mix(horizVault, zenithVault, pow(clamp(h, 0., 1.), 0.55));
        color += (.008 + .14 * opening) * vec3(.66,.80,1.);
        color += whiteFlash * uFlash * ((.032 + source * .52) + .82 * core);
        color = mix(stormMist(d), color, smoothstep(-.042,.111+.036*away,d.y));
        stormSky = color + beamMist(d, 1600.);
      } else {
        float a = atan(d.x, -d.z);
        float b = a+.18;
        float u = fract(.737 + b * .15915494 + .146*sin(b) + .044*sin(2.*b));
        float lift = min(.95,2.38*h/(1.+1.28*h));
        vec2 p = vec2(u * .93 + .07, .022 + lift);
        vec2 gust = vec2(sin(a*6. + lift*4. + uTime*.071), sin(12.*lift + a*3. + uTime*.089));
        p += gust * vec2(.0027,.0061) + vec2(.017*sin(uTime*.1), .006*cos(uTime*.05));
        vec3 clouds = texture2D(uSky, p).rgb;
        if (u > .928) {
          clouds = mix(clouds, texture2D(uSky, p-vec2(.93,0.)).rgb, smoothstep(.928,1.,u));
        }
        vec2 scudUV = vec2(.48,.53)+.237*vec2(d.x,d.z)+.058*vec2(sin(uTime*.11),cos(uTime*.118));
        scudUV.y += .195*sin(7.2*h+.32*d.z);
        vec3 scud = texture2D(uSky,scudUV).rgb;
        float lee = smoothstep(-.68,.54,d.z);
        clouds = mix(clouds,scud*.82,(.12+.39*lee)*smoothstep(.035,.159,h));
        float y = dot(clouds, vec3(.26,.55,.19));
        vec3 base = mix(clouds, vec3(y), .68) * vec3(.67,.824,1.00);
        vec3 color = base*base*(.32 + y*y*.93) + vec3(.0014,.0031,.0063);
        color += (.001+.045*opening)*vec3(.63,.77,1.);
        vec2 bankUV = vec2(.547+.19*d.x-.227*d.z,.104+lift);
        bankUV += .047*vec2(sin(.074*uTime+a*2.+lift*5.),sin(a*6.+uTime*.052));
        float cloud = texture2D(uSky,bankUV).g;
        float billow = smoothstep(.088,.463,cloud*.79+scud.b*.21);
        float curtain = texture2D(uSky,vec2(.51+.37*sin(a+.59+.009*uTime)+.12*h,.042+.212*lift)).g;
        float downpour = smoothstep(.078,.252,curtain)*exp(-34.*sq(h-.06));
        color += vec3(.028,.042,.067)*away*billow*(.69+.31*scud.b);
        color += vec3(.01,.017,.022)*downpour*(.36+.64*away);
        color += whiteFlash * uFlash * ((.024+source*.43) * (.108+1.06*y) + .71*core);
        color = mix(stormMist(d), color, smoothstep(-.042,.111+.036*away,d.y+.019*(downpour-.5)));
        stormSky = color + beamMist(d, 1600.);
      }
    }

    vec3 calmSky = vec3(0.0);
    if (uStormMix < 0.998) {
      vec3 belowHoriz = vec3(0.016, 0.185, 0.365);
      calmSky = d.y >= -0.01
        ? calmSkyRadiance(d)
        : mix(calmSkyRadiance(normalize(vec3(d.x, 0.01, d.z))), belowHoriz, 1.0 - smoothstep(-0.18, -0.01, d.y));
    }

    airCol = mix(calmSky, stormSky, uStormMix);
    if (uSkyUseCloudEnv > 0.5 && d.y > 0.0) {
      airCol = applyVolCloudEnv(airCol, d);
    }
  }

  // ---- 2. Underwater Deep Abyssal Background Gradient (seamlessly matches diving water column!) ----
  vec3 uwCol = vec3(0.0);
  if (uwCam > 0.001) {
    float upY = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 uwDeep = mix(vec3(0.007, 0.115, 0.215), vec3(0.003, 0.022, 0.040), uStormMix);
    vec3 uwMid  = mix(vec3(0.030, 0.360, 0.490), vec3(0.009, 0.058, 0.090), uStormMix);
    vec3 uwUp   = mix(vec3(0.080, 0.520, 0.640), vec3(0.022, 0.118, 0.165), uStormMix);
    uwCol = mix(uwDeep, uwMid, smoothstep(0.0, 0.50, upY));
    uwCol = mix(uwCol, uwUp, smoothstep(0.50, 1.0, upY));
  }

  gl_FragColor = vec4(mix(airCol, uwCol, uwCam), 1.);
}
