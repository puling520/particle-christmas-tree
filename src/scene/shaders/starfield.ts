export const starfieldVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uOpacity;
  uniform float uMotion;

  attribute float aSize;
  attribute float aPhase;
  attribute float aSpeed;
  attribute vec3 aColor;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vTwinkle;

  void main() {
    vec3 pos = position;
    pos.x += sin(uTime * 0.022 + aPhase * 6.283) * 0.28 * uMotion;
    pos.y += cos(uTime * 0.018 + aPhase * 6.283) * 0.22 * uMotion;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float twinkle = 0.62 + 0.38 * sin(uTime * aSpeed + aPhase * 6.283);
    gl_PointSize = aSize * uPixelRatio * (36.0 / max(1.0, -mvPosition.z));
    gl_PointSize = clamp(gl_PointSize, 0.55 * uPixelRatio, 5.5 * uPixelRatio);

    vColor = aColor;
    vAlpha = uOpacity * (0.18 + 0.5 * twinkle);
    vTwinkle = twinkle;
  }
`

export const starfieldFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vTwinkle;

  void main() {
    vec2 p = gl_PointCoord - 0.5;
    float d = length(p);
    if (d > 0.5) discard;

    float core = smoothstep(0.5, 0.02, d);
    float glow = pow(core, 2.8);
    float spikes = 0.0;

    if (vTwinkle > 0.9) {
      float horizontal = pow(max(0.0, 1.0 - abs(p.y) * 25.0), 4.0) *
        pow(max(0.0, 1.0 - abs(p.x) * 2.0), 2.0);
      float vertical = pow(max(0.0, 1.0 - abs(p.x) * 25.0), 4.0) *
        pow(max(0.0, 1.0 - abs(p.y) * 2.0), 2.0);
      spikes = (horizontal + vertical) * 0.7;
    }

    float alpha = (glow * 0.7 + core * 0.3 + spikes) * vAlpha;
    gl_FragColor = vec4(vColor * (0.72 + core), alpha);
  }
`
