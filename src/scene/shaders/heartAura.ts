export const heartAuraVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const heartAuraFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform float uTree;
  varying vec2 vUv;

  float heartField(vec2 p) {
    float a = p.x * p.x + p.y * p.y - 1.0;
    return a * a * a - p.x * p.x * p.y * p.y * p.y;
  }

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    vec2 q = vec2(p.x * 1.2, p.y * 1.05 + 0.055);
    float field = heartField(q);
    float inside = smoothstep(0.04, -0.28, field);
    float center = exp(-length(p * vec2(0.9, 1.2)) * 2.7);

    float cloud = sin(p.x * 7.0 + uTime * 0.18) * sin(p.y * 9.0 - uTime * 0.14);
    cloud = 0.5 + 0.5 * cloud;
    float veins = pow(cloud, 3.0) * 0.18;

    vec3 deepBlue = vec3(0.03, 0.1, 0.32);
    vec3 iceBlue = vec3(0.32, 0.55, 1.0);
    vec3 color = mix(deepBlue, iceBlue, center * 0.82 + veins);
    float alpha = inside * (0.085 + center * 0.3 + veins * 0.15) * uOpacity;
    alpha *= 1.0 - smoothstep(0.0, 0.82, uTree);

    gl_FragColor = vec4(color, alpha);
  }
`
