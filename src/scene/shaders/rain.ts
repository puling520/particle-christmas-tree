export const rainVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;

  attribute float aSeed;
  attribute float aTail;
  attribute float aSpeed;
  attribute float aLength;

  varying float vAlpha;

  void main() {
    float range = 9.4;
    float headY = 5.6 - mod(uTime * aSpeed + aSeed * range, range);
    float y = headY + aTail * aLength;
    vec3 pos = vec3(position.x, y, position.z);
    pos.x += sin(uTime * 0.16 + position.x * 1.3) * 0.045;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);

    float fade = smoothstep(-4.4, 5.6, y);
    vAlpha = uOpacity * (1.0 - aTail * 0.82) * fade;
  }
`

export const rainFragmentShader = /* glsl */ `
  varying float vAlpha;
  void main() {
    gl_FragColor = vec4(vec3(0.72, 0.86, 1.0), vAlpha * 0.32);
  }
`
