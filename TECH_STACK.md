# 技术栈与架构约束

## 推荐技术

-   React + TypeScript + Vite：应用框架和开发构建。
-   Three.js：WebGL 场景与渲染。
-   React Three Fiber：React
    场景组织；如确实增加复杂度，可对性能敏感的粒子核心使用原生
    Three.js。
-   @react-three/drei：只引入实际需要的辅助能力。
-   GSAP：时间轴、缓动和场景编排；不要让 GSAP 与 React
    状态重复控制同一属性。
-   GLSL / ShaderMaterial：粒子顶点位置、大小、透明度、颜色和扰动。
-   @react-three/postprocessing 或 Three.js 官方后处理：Bloom
    等效果。按兼容性选择其一，避免重复后处理链。
-   Playwright：端到端浏览器检查。
-   ESLint + TypeScript 检查：基础质量门禁。

## 实施约束

1.  初始化前检查 Node/npm 版本、GPU/WebGL 浏览器支持和仓库状态。
2.  使用当前稳定且彼此兼容的包版本；不要照抄未经验证的版本号。
3.  优先使用 `THREE.Points + BufferGeometry + ShaderMaterial`
    或等效批处理方式。禁止每个粒子一个 React 组件/独立 Mesh。
4.  粒子数据尽量使用 TypedArray；避免每帧分配大型数组或创建临时对象。
5.  粒子形态目标坐标在初始化/形态变化时生成，逐帧只更新必要 uniforms。
6.  对高性能 GPU 可启用更高粒子数/后处理；低性能设备自动降低
    DPR、粒子数和后处理质量。
7.  将粒子数、颜色、尺寸、速度、Bloom 参数、时间轴时长集中到
    `src/config/`。
8.  使用 `prefers-reduced-motion`，并在页面不可见时暂停或降频。
9.  所有资源必须有清理逻辑；卸载场景时释放
    geometry、material、texture、renderer 等资源。
10. 不要在浏览器端暴露任何 DeepSeek API Key。AI API 只用于开发
    Agent，不属于最终网页运行时。

## 建议目录

``` text
src/
  app/
  components/
  scene/
    Scene.tsx
    StarField.tsx
    ShootingStars.tsx
    ParticleField.tsx
    ParticleHeart.tsx
    ParticleTree.tsx
    TreeTopStar.tsx
    Gifts.tsx
  particles/
    generators/
    shaders/
    buffers/
  animation/
    timeline.ts
    states.ts
    transitions.ts
  interaction/
    pointer.ts
    gestures.ts
  config/
  hooks/
  styles/
  tests/
public/
  audio/
  textures/
reference/
```

目录可按实现调整，但职责必须清晰。

## 质量门禁

每个阶段至少运行相关 lint/typecheck/build；完成交互后运行
Playwright。最终 README 中记录真实命令和结果。
