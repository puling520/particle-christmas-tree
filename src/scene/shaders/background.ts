export const backgroundVertexShader = /* glsl */ `
  varying vec3 vPosition;
  varying vec2 vUv;

  void main() {
    vPosition = position;
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const backgroundFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uIntro;
  uniform float uAudioLow;
  uniform vec3 uDeep;
  uniform vec3 uUpper;
  uniform vec3 uNebula;
  uniform vec3 uGlow;
  uniform vec3 uViolet;
  varying vec3 vPosition;
  varying vec2 vUv;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  void main() {
    vec3 dir = normalize(vPosition);
    float y = dir.y * 0.5 + 0.5;
    float horizon = smoothstep(0.0, 1.0, y);

    vec3 col = mix(uDeep, uUpper, horizon);

    // A cool, breathing nebula behind the tree.
    vec2 p = dir.xz / max(0.16, dir.y + 1.3);
    float n1 = sin(p.x * 2.2 + uTime * 0.018) * 0.5 + 0.5;
    float n2 = sin(p.y * 3.1 - uTime * 0.014 + 1.7) * 0.5 + 0.5;
    float n3 = sin((p.x + p.y) * 1.35 + 2.2) * 0.5 + 0.5;
    float nebula = pow(n1 * 0.45 + n2 * 0.25 + n3 * 0.2, 3.4);
    col += uNebula * nebula * (1.0 + uAudioLow * 0.55);

    vec2 centered = vUv - vec2(0.5, 0.53);
    float centerGlow = exp(-length(centered * vec2(1.25, 1.55)) * 4.6);
    col += uGlow * centerGlow * (1.0 + uAudioLow * 0.4);

    float violetHaze = exp(-length(centered - vec2(-0.26, 0.24)) * 4.0);
    col += uViolet * violetHaze * 0.55;

    float grain = hash(vUv * vec2(1280.0, 720.0) + uTime * 0.03) - 0.5;
    col += grain * 0.008;

    // Vignette to keep the centre luminous and the edges cinematic.
    float vignette = smoothstep(0.92, 0.22, length(centered * vec2(0.9, 1.05)));
    col *= 0.72 + vignette * 0.34;

    gl_FragColor = vec4(col * uIntro, 1.0);
  }
`
