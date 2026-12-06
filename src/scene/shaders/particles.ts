export const mainParticleVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uHeart;
  uniform float uTree;
  uniform float uOutro;
  uniform float uHeartGlow;
  uniform float uTreeGlow;
  uniform float uOpacity;
  uniform float uPixelRatio;
  uniform float uWish;
  uniform float uIntensity;
  uniform float uMotion;
  uniform float uAudioLow;
  uniform float uAudioMid;
  uniform float uAudioHigh;
  uniform float uAudioEnergy;
  uniform float uAudioPeak;
  uniform vec3 uTint;
  uniform float uTintMix;
  uniform vec3 uPointer;
  uniform float uPointerStrength;
  uniform vec3 uClickOrigin;
  uniform float uClickStrength;
  uniform float uFormMorph;
  uniform float uFormBlend;
  uniform float uFormA;
  uniform float uFormB;

  attribute vec3 aHeart;
  attribute vec3 aTree;
  attribute vec3 aStar;
  attribute vec3 aSnowflake;
  attribute vec3 aGalaxy;
  attribute vec3 aText;
  attribute vec3 aScatter;
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aEdge;
  attribute float aDelay;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vSpark;

  const float TAU = 6.28318530718;

  vec3 formPosition(float formId) {
    if (formId < 0.5) return aTree;
    if (formId < 1.5) return aHeart;
    if (formId < 2.5) return aStar;
    if (formId < 3.5) return aSnowflake;
    if (formId < 4.5) return aGalaxy;
    return aText;
  }

  void main() {
    float heartT = smoothstep(aDelay * 0.28, 0.64 + aDelay * 0.34, uHeart);
    float treeT = smoothstep(aDelay * 0.28, 0.66 + aDelay * 0.32, uTree);
    float outroT = smoothstep(0.0, 1.0, uOutro);

    vec3 pos = position;
    pos = mix(pos, aHeart, heartT);

    // A quiet heartbeat and a living, breathing edge.
    vec2 heartCenter = vec2(0.0, 0.2);
    float beat = 1.0 + sin(uTime * 1.55 + 0.5) * 0.012 * heartT * (1.0 - treeT) * uMotion;
    pos.xy = heartCenter + (pos.xy - heartCenter) * beat;
    float heartShimmer = sin(uTime * 1.15 + aPhase * TAU + pos.y * 1.7);
    pos.x += heartShimmer * 0.018 * heartT * (1.0 - treeT) * uMotion;
    pos.z += cos(uTime * 0.95 + aPhase * TAU) * 0.025 * heartT * uMotion;

    pos = mix(pos, aTree, treeT);

    // Volumetric tree shimmer: more motion at the edges than in the core.
    float sway = sin(uTime * 0.55 + pos.y * 1.32 + aPhase * TAU) * 0.026 * treeT * uMotion;
    pos.x += sway;
    pos.z += cos(uTime * 0.48 + pos.y * 1.08 + aPhase * TAU) * 0.022 * treeT * uMotion;
    float treeBreathe = 1.0 + sin(uTime * 0.42) * 0.006 * treeT * uMotion;
    treeBreathe *= 1.0 + (uAudioLow * 0.026 + uAudioEnergy * 0.01) * treeT * uMotion;
    pos.xz *= treeBreathe;

    // A barely perceptible turn makes the spiral branches feel alive.
    float treeSpin = uTime * 0.035 * treeT * uMotion;
    float spinCos = cos(treeSpin);
    float spinSin = sin(treeSpin);
    pos.xz = mat2(spinCos, -spinSin, spinSin, spinCos) * pos.xz;

    // Wishes send a soft golden ripple through the whole canopy.
    float wishMotion = mix(0.35, 1.0, uMotion);
    pos.x += sin(aPhase * TAU + uTime * 1.2) * 0.018 * uWish * treeT * wishMotion;
    pos.y += cos(aPhase * TAU + uTime * 1.0) * 0.012 * uWish * treeT * wishMotion;

    // Outro: the tree becomes a slowly rising cloud of stardust.
    vec3 scatterPos = aScatter + vec3(
      sin(aPhase * TAU + uTime * 0.23),
      cos(aPhase * TAU + uTime * 0.19),
      sin(aPhase * TAU * 1.7 + uTime * 0.16)
    ) * 0.85 * uMotion;
    pos = mix(pos, scatterPos, outroT);

    vec3 formA = formPosition(uFormA);
    vec3 formB = formPosition(uFormB);
    vec3 formPos = mix(formA, formB, uFormBlend);
    pos = mix(pos, formPos, uFormMorph);

    // The explored forms get a quieter, independent breathing layer.
    float formMotion = uFormMorph * uMotion;
    pos.x += sin(uTime * 0.68 + aPhase * TAU + pos.y * 0.7) * 0.018 * formMotion;
    pos.y += cos(uTime * 0.57 + aPhase * TAU + pos.x * 0.5) * 0.013 * formMotion;

    // Music adds a soft pressure wave across the current formation.
    float audioMotion = (uAudioLow * 0.55 + uAudioMid * 0.35) * uMotion;
    pos.x += sin(aPhase * TAU + uTime * 1.1 + pos.y * 0.8) * 0.03 * audioMotion;
    pos.y += cos(aPhase * TAU + uTime * 0.9 + pos.x * 0.7) * 0.022 * audioMotion;

    // The pointer gently pushes the nearby constellation aside.
    if (uPointerStrength > 0.001) {
      vec3 pointerDelta = pos - uPointer;
      float pointerDistance = length(pointerDelta);
      float influence = exp(-pointerDistance * pointerDistance * 0.55) * uPointerStrength;
      pos += normalize(pointerDelta + vec3(0.0001)) * influence * 0.42;
    }

    // A click sends a short, local ripple through the current shape.
    if (uClickStrength > 0.001) {
      vec3 clickDelta = pos - uClickOrigin;
      float clickDistance = length(clickDelta);
      float wave = sin(clickDistance * 4.6 - uTime * 9.0);
      float influence = exp(-clickDistance * clickDistance * 0.22) * uClickStrength;
      pos += normalize(clickDelta + vec3(0.0001)) * wave * influence * 0.24;
      pos.y += cos(clickDistance * 3.2 - uTime * 7.0) * influence * 0.08;
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float twinkle = 0.72 + 0.28 * sin(uTime * aSpeed + aPhase * TAU);
    float glow = 1.0 + aEdge * (0.24 + 0.36 * sin(uTime * 1.7 + aPhase * TAU)) * uHeartGlow;
    glow += aEdge * 0.62 * uTreeGlow * (0.52 + 0.48 * sin(uTime * 2.25 + aPhase * TAU));
    glow += uWish * 0.55 * aEdge;

    float formBoost = 1.0 + uFormMorph * 0.2;
    float wishBoost = 1.0 + uWish * 0.32;
    float audioBoost =
      1.0 +
      uAudioHigh * 0.34 +
      uAudioEnergy * 0.22 +
      uAudioLow * 0.08 +
      uAudioPeak * 0.5;
    float size = aSize * twinkle * glow * formBoost * wishBoost * audioBoost;
    gl_PointSize = size * uPixelRatio * (270.0 / max(0.1, -mvPosition.z));
    gl_PointSize = clamp(gl_PointSize, 0.6 * uPixelRatio, 18.0 * uPixelRatio);

    float treeGrade = smoothstep(0.0, 1.0, uTree);
    vColor = aColor * (0.9 + aEdge * 0.5 * uHeartGlow + aEdge * 0.22 * uTreeGlow);
    vColor = mix(vColor, vColor * vec3(0.55, 0.76, 1.32), treeGrade * 0.72);
    vColor *= mix(1.0, 0.86, treeGrade);
    float vLuma = dot(vColor, vec3(0.299, 0.587, 0.114));
    vec3 tinted = vec3(vLuma) * uTint * 1.32;
    vColor = mix(vColor, tinted, uTintMix);
    vColor *= 1.0 + uAudioHigh * 0.22;
    vAlpha = uOpacity * uIntensity * (0.085 + aEdge * 0.36) * twinkle;
    vAlpha += uOpacity * uIntensity * aEdge * 0.12 * (0.5 + 0.5 * sin(uTime * 3.0 + aPhase * TAU)) * uHeartGlow;
    vAlpha *= (1.0 + uFormMorph * 0.18) * (1.0 + uWish * 0.22);
    vAlpha *= 1.0 + uAudioHigh * 0.16 + uAudioEnergy * 0.14 + uAudioPeak * 0.3;
    vAlpha = clamp(vAlpha, 0.0, 1.0);
    vSpark = step(0.985, aEdge) * (0.5 + 0.5 * sin(uTime * 2.4 + aPhase * TAU));
  }
`

export const mainParticleFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vSpark;

  void main() {
    vec2 p = gl_PointCoord - 0.5;
    float d = length(p);
    if (d > 0.5) discard;

    float core = smoothstep(0.5, 0.015, d);
    float halo = pow(core, 2.1);
    float hot = pow(core, 9.0);

    float spikes = 0.0;
    if (vSpark > 0.01) {
      float horizontal = pow(max(0.0, 1.0 - abs(p.y) * 22.0), 3.0) *
        pow(max(0.0, 1.0 - abs(p.x) * 1.85), 1.5);
      float vertical = pow(max(0.0, 1.0 - abs(p.x) * 22.0), 3.0) *
        pow(max(0.0, 1.0 - abs(p.y) * 1.85), 1.5);
      spikes = (horizontal + vertical) * vSpark;
    }

    float alpha = (halo * 0.62 + core * 0.38 + spikes * 0.8) * vAlpha;
    vec3 color = vColor * (0.7 + core * 1.05);
    color += vec3(0.18, 0.3, 0.52) * hot;
    color += vec3(0.7, 0.82, 1.0) * spikes * 0.85;

    gl_FragColor = vec4(color, min(alpha, 1.0));
  }
`
