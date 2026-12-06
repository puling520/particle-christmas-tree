export const meteorVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const meteorFragmentShader = /* glsl */ `
  uniform float uLife;
  uniform float uTime;
  uniform vec3 uColor;
  varying vec2 vUv;

  void main() {
    float along = vUv.x;
    float across = abs(vUv.y - 0.5) * 2.0;

    float body = pow(along, 2.2) * smoothstep(1.0, 0.0, across);
    float head = smoothstep(0.75, 1.0, along) * smoothstep(1.0, 0.3, across);
    float sparkle = 0.8 + 0.2 * sin(uTime * 10.0 + along * 30.0);

    float alpha = (body * 0.78 + head * 1.9) * uLife * (1.0 - smoothstep(0.92, 1.0, along));
    vec3 color = uColor * (0.9 + head * 2.2) * sparkle;
    gl_FragColor = vec4(color, alpha);
  }
`
