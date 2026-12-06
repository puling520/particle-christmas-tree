export const topStarVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const topStarFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform float uWish;
  uniform float uAudioHigh;
  uniform float uAudioEnergy;
  uniform vec3 uTint;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float d = length(p);
    float pulse = 0.86 + 0.14 * sin(uTime * 2.0);

    float halo = exp(-d * 4.35) * 2.3;
    float core = exp(-d * 23.0) * 4.6;
    float horizontal = exp(-abs(p.y) * 31.0) * exp(-abs(p.x) * 1.9);
    float vertical = exp(-abs(p.x) * 31.0) * exp(-abs(p.y) * 1.9);
    float diagonal = (
      exp(-abs(p.x - p.y) * 27.0) +
      exp(-abs(p.x + p.y) * 27.0)
    ) * exp(-d * 2.2) * 0.38;
    float rays = (horizontal + vertical) * 1.05 + diagonal;

    vec3 color = vec3(0.84, 0.92, 1.0) * (halo + core * 1.35);
    color += vec3(0.58, 0.76, 1.0) * rays * 0.72;
    color += vec3(1.0, 0.78, 0.36) * uWish * (halo * 0.55 + core * 0.45);
    color *= uTint;
    color *= pulse * (1.0 + uWish * 0.45);
    color *= 1.0 + uAudioHigh * 0.5 + uAudioEnergy * 0.24;

    float alpha = clamp(
      (halo * 0.38 + core * 0.8 + rays * 0.7) *
        uOpacity *
        (1.0 + uWish * 0.25) *
        (1.0 + uAudioHigh * 0.18 + uAudioEnergy * 0.12),
      0.0,
      1.0
    );
    gl_FragColor = vec4(color, alpha);
  }
`
