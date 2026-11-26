/**
 * Procedural backdrop shader for VOIDVEIL.
 *
 * The fragment shader implements 4 visual modes selected by a uniform int
 * (uMode). The seeded RNG chooses uMode + frequencies + distortion + palette
 * roles per visit, so the backdrop is unique every time.
 */

export const voidVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const voidFrag = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform int   uMode;        // 0 fbm | 1 voronoi | 2 hex | 3 rings
  uniform float uFreq;        // base frequency
  uniform float uDistort;     // distortion amount
  uniform float uSpeed;       // time multiplier
  uniform float uContrast;    // 0.5..1.5
  uniform vec3  uColorA;
  uniform vec3  uColorB;
  uniform vec3  uColorC;
  uniform vec3  uColorBg;

  // ---------- hash / noise utilities ----------
  float hash11(float p) { return fract(sin(p * 127.1) * 43758.5453); }
  vec2  hash22(vec2 p) {
    p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
    return fract(sin(p) * 43758.5453) * 2.0 - 1.0;
  }
  float hash21(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  // 2D value/gradient noise
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  // Fractional Brownian Motion
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p *= 2.02;
      a *= 0.5;
    }
    return v;
  }

  // Voronoi → returns distance to nearest cell point
  float voronoi(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    float minDist = 1.0;
    for (int y = -1; y <= 1; y++) {
      for (int x = -1; x <= 1; x++) {
        vec2 n = vec2(float(x), float(y));
        vec2 r = n + 0.5 + 0.5 * hash22(i + n) - f;
        minDist = min(minDist, dot(r, r));
      }
    }
    return sqrt(minDist);
  }

  // Hex grid distance field (truchet-ish)
  float hexGrid(vec2 p) {
    const vec2 s = vec2(1.0, 1.7320508);
    vec4 hC = floor(vec4(p, p - vec2(0.5, 1.0)) / s.xyxy) + 0.5;
    vec4 h  = vec4(p - hC.xy * s, p - (hC.zw + 0.5) * s);
    vec2 d  = dot(h.xy, h.xy) < dot(h.zw, h.zw) ? h.xy : h.zw;
    return max(abs(d.x) * 0.866 + d.y * 0.5, -d.y);
  }

  void main() {
    // Center-origin uvs, aspect-tolerant by being a square plane.
    vec2 uv = vUv * 2.0 - 1.0;
    float t = uTime * uSpeed;

    // Light flowing distortion that bends every mode.
    vec2 q = uv * uFreq;
    vec2 warp = vec2(
      fbm(q + vec2(0.0, t * 0.3)),
      fbm(q + vec2(5.2, t * 0.27))
    );
    q += (warp - 0.5) * uDistort;

    float field;
    if (uMode == 0) {
      // fbm clouds
      field = fbm(q + t * 0.15);
    } else if (uMode == 1) {
      // voronoi cells, inverted for glowing centers
      field = 1.0 - voronoi(q + t * 0.2);
    } else if (uMode == 2) {
      // hex grid pulsing
      float h = hexGrid(q * 0.7 + t * 0.1);
      field = smoothstep(0.45, 0.5, h) * 0.6 + fbm(q * 0.5 + t * 0.1) * 0.4;
    } else {
      // radial rings + noise
      float r = length(uv);
      field = sin(r * uFreq * 4.0 - t * 1.4) * 0.5 + 0.5;
      field = mix(field, fbm(q + t * 0.1), 0.4);
    }

    field = clamp(pow(field, uContrast), 0.0, 1.0);

    // 3-stop palette ramp.
    vec3 col = mix(uColorBg, uColorA, smoothstep(0.0, 0.45, field));
    col      = mix(col,      uColorB, smoothstep(0.4, 0.75, field));
    col      = mix(col,      uColorC, smoothstep(0.75, 1.0, field));

    // Subtle vignette to feel painterly under the wordmark.
    float vig = smoothstep(1.3, 0.4, length(uv));
    col *= 0.55 + 0.45 * vig;

    gl_FragColor = vec4(col, 1.0);
  }
`;
