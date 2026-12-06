export const goldVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uGold;
  uniform float uWish;
  uniform float uPixelRatio;
  uniform float uMotion;
  uniform float uFormDecor;
  uniform float uAudioHigh;
  uniform float uAudioEnergy;
  uniform float uAudioPeak;
  uniform vec3 uTint;

  attribute float aSize;
  attribute float aPhase;
  attribute float aSpeed;
  attribute vec3 aColor;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vSparkle;

  const float TAU = 6.28318530718;

  void main() {
    vec3 pos = position;
    float drift = pow(0.5 + 0.5 * sin(uTime * aSpeed * 0.32 + aPhase * TAU), 2.0);
    pos.y += drift * 0.62 * uGold * uMotion;
    pos.x += sin(uTime * 0.38 + aPhase * TAU) * 0.17 * uGold * uMotion;
    pos.z += cos(uTime * 0.31 + aPhase * TAU) * 0.12 * uGold * uMotion;

    float wishPulse = sin(uTime * 3.4 + aPhase * TAU) * 0.5 + 0.5;
    pos *= 1.0 + uWish * 0.035 * wishPulse;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float twinkle = 0.5 + 0.5 * sin(uTime * aSpeed + aPhase * TAU);
    float audioBoost =
      1.0 + uAudioHigh * 0.55 + uAudioEnergy * 0.3 + uAudioPeak * 0.7;
    float size = aSize * (0.65 + 0.55 * twinkle) * (1.0 + uWish * 0.6);
    size *= audioBoost;
    gl_PointSize = size * uPixelRatio * (285.0 / max(0.1, -mvPosition.z));
    gl_PointSize = clamp(gl_PointSize, 0.65 * uPixelRatio, 18.0 * uPixelRatio);

    vColor = aColor * uTint * (0.8 + twinkle * 0.85 + uWish * 0.6);
    vAlpha = uGold * uFormDecor * (0.45 + twinkle * 0.75) * audioBoost;
    vSparkle = step(0.075, aSize);
  }
`

export const goldFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vSparkle;

  void main() {
    vec2 p = gl_PointCoord - 0.5;
    float d = length(p);
    if (d > 0.5) discard;
    float core = smoothstep(0.5, 0.02, d);
    float glow = pow(core, 2.6);

    float spikes = 0.0;
    if (vSparkle > 0.5) {
      float horizontal = exp(-abs(p.y) * 26.0) * exp(-abs(p.x) * 2.7);
      float vertical = exp(-abs(p.x) * 26.0) * exp(-abs(p.y) * 2.7);
      spikes = (horizontal + vertical) * 0.7;
    }

    float alpha = (glow * 0.72 + core * 0.4 + spikes * 0.6) * vAlpha;
    vec3 color = vColor * (0.7 + core * 1.4) + vec3(0.7, 0.45, 0.1) * spikes;
    gl_FragColor = vec4(color, min(alpha, 1.0));
  }
`
