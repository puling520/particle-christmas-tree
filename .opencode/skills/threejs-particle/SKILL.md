---
description: Design and implement performant Three.js particle systems,
  GLSL shaders, and continuous shape morphing for the Particle Christmas
  scene.
name: threejs-particle
---

# Three.js Particle Systems Skill

Before editing particle code, read `TECH_STACK.md`, `ANIMATION_SPEC.md`,
and `VISUAL_QUALITY.md`.

## Workflow

1.  Inspect the existing scene and avoid replacing working code without
    evidence.
2.  Define stable particle IDs and deterministic seeded attributes.
3.  Generate source/target positions in typed arrays.
4.  Use a batched `THREE.Points`/`BufferGeometry` and custom
    ShaderMaterial (or justify a better GPU approach).
5.  Keep per-frame work on GPU where practical; update uniforms rather
    than rebuilding arrays.
6.  Implement shape morph with a progress uniform, easing, and
    controlled arc/noise.
7.  Tune particle size, alpha, color, blending and depth behavior to
    retain silhouette.
8.  Measure performance before increasing particle count.

## Shader rules

-   Avoid unbounded loops and expensive per-particle CPU work.
-   Avoid allocating objects/arrays in the render loop.
-   Keep shader uniforms and attributes documented.
-   Ensure points remain visible across device pixel ratios and viewport
    sizes.
-   Avoid additive overexposure; clamp or shape intensity.
-   Include a deterministic debug mode with reduced particles and fixed
    seed.

## Shape generation

-   Heart sampling must produce a recognizable silhouette and optional
    interior fill.
-   Tree sampling must preserve a clear conical profile and visible
    spiral/branch structure.
-   Match source/target particle counts or define deterministic
    remapping.
-   A morph must preserve particle identity and continuity.
-   Provide screenshots for heart, mid-transition, and completed tree.

## Completion

Run typecheck/build and browser validation. Record actual particle
count, DPR, and observed performance. Never claim GPU performance
without measurement.
