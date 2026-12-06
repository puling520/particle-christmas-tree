export const spiralVertexShader = /* glsl */ `
  attribute float aT;
  varying float vT;
  varying float vAngle;

  void main() {
    vT = aT;
    vAngle = atan(position.z, position.x);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const spiralFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform float uDim;
  uniform float uFormDecor;
  uniform float uAudioLow;
  uniform float uAudioHigh;
  uniform float uAudioEnergy;
  uniform vec3 uColor;
  uniform vec3 uGold;

  varying float vT;
  varying float vAngle;

  void main() {
    float wave = 0.5 + 0.5 * sin(vT * 20.0 - uTime * 1.55);
    float pulse = pow(wave, 8.0);
    float warm = smoothstep(0.34, 0.0, vT);

    vec3 color = mix(uColor, uGold, warm * 0.82);
    color += mix(uColor, vec3(1.0), 0.55) * pulse * 0.95;
    color += vec3(0.8, 0.55, 0.2) * warm * 0.16;
    color *= 1.0 + uAudioHigh * 0.24;

    float audioPulse = 1.0 + uAudioEnergy * 0.32 + uAudioLow * 0.2;
    float alpha =
      uOpacity * uDim * uFormDecor * (0.26 + pulse * 0.74) * audioPulse;
    gl_FragColor = vec4(color, alpha);
  }
`
