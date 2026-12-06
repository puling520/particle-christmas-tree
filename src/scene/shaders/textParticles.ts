export const textParticleVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform float uPixelRatio;
  uniform float uFormDecor;

  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.y += sin(uTime * 0.9 + aPhase * 6.283) * 0.014;
    pos.x += cos(uTime * 0.7 + aPhase * 6.283) * 0.01;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float twinkle = 0.55 + 0.45 * sin(uTime * 1.8 + aPhase * 6.283);
    gl_PointSize = aSize * uPixelRatio * (230.0 / max(0.1, -mvPosition.z));
    gl_PointSize = clamp(gl_PointSize, 0.55 * uPixelRatio, 8.0 * uPixelRatio);

    vColor = aColor;
    vAlpha = uOpacity * uFormDecor * (0.45 + 0.62 * twinkle);
  }
`

export const textParticleFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 p = gl_PointCoord - 0.5;
    float d = length(p);
    if (d > 0.5) discard;

    float core = smoothstep(0.5, 0.03, d);
    float glow = pow(core, 2.0);
    gl_FragColor = vec4(vColor * (0.7 + core), (glow * 0.62 + core * 0.38) * vAlpha);
  }
`
