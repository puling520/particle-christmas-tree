export const ringVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform float uOffset;
  uniform float uDim;

  attribute float aAngle;
  varying float vAngle;
  varying float vAlpha;

  void main() {
    vAngle = aAngle;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    float shimmer = 0.44 + 0.56 * pow(0.5 + 0.5 * sin(aAngle * 2.0 - uTime * 0.75 + uOffset), 3.0);
    vAlpha = uOpacity * uDim * shimmer;
  }
`

export const ringFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  varying float vAngle;
  varying float vAlpha;

  void main() {
    gl_FragColor = vec4(uColor, vAlpha);
  }
`
