# Particle Christmas V2 技术审计

审计日期：2026-12-06  
审计基线：`ed0013b`（GitHub Pages 当前线上版本）  
线上地址：<https://puling520.github.io/particle-christmas-tree/>  
源码：<https://github.com/puling520/particle-christmas-tree>

## 1. 审计范围与基线

已检查：

- 项目目录、Git 状态、依赖版本、构建与测试脚本
- `README.md`、`AGENTS.md`、项目规格文件、Vite / ESLint / Playwright 配置
- `ExperienceController` 与 GSAP master timeline
- `MainParticles` 粒子系统、几何生成与全部 GLSL shader
- 星空、星云、爱心、圣诞树、螺旋光带、树顶星、礼物、金色粒子、粒子文字、许愿星光
- 指针、点击、拖动、缩放、暂停/重播、声音、分享、fallback、reduced-motion
- GitHub Actions / GitHub Pages 部署与生产构建

当前基线实测：

| 项目 | 结果 |
| --- | --- |
| `npm run lint` | 通过 |
| `npm run build` | 通过 |
| `npx playwright test` | 8 passed |
| 构建产物 | 1.4 MB 未压缩 / 约 401 KB gzip |
| 源码文件 | 54 个（不含 node_modules / dist） |
| 桌面高性能参考 | RTX 5060 + Chrome headless：约 240 rAF/s，最差帧约 5.1 ms |
| 移动端参考 | 390×844 DPR 2 + Chrome headless：约 240 rAF/s |

性能数据来自无头 Chrome，无头环境不锁垂直同步；它只能作为回归基线，不能替代真实手机或真实显示器测试。

工作区在审计开始时是干净的，线上版本对应 `ed0013b`。

## 2. 当前架构

```text
React 19 + TypeScript + Vite 8
  App / UI / ErrorBoundary / Loading / Controls / Share / Wish
    ↓
ExperienceController（单一状态机）
  + buildExperienceTimeline（GSAP）
    ↓
R3F Canvas
  Scene
    MainParticles / Starfield / Rain / Meteors / HeartAura
    TreeRings / TopStar / Gifts / GoldDust / SideText
    WishFlight / PointerInteraction / CameraRig
    NebulaBackground + Postprocessing(Bloom + Vignette)
```

### 状态机

`INTRO → HEART_FORMATION → HEART_HOLD → TREE_TRANSFORMATION → TREE_REVEAL → DECORATION → OUTRO`

- 暂停、继续、重播、速度、可见性处理都在 `ExperienceController`
- UI 只订阅快照；GSAP 直接驱动共享 `runtime` uniform
- 粒子形变不依赖 React 渲染，适合继续扩展

### 粒子系统

目前所有主形态共用一个 `THREE.Points`：

- 88k / 52k / 30k 三档粒子数
- 属性：起点、爱心目标、树目标、Outro 云目标、颜色、尺寸、相位、速度、边缘权重、形变延迟
- 顶点着色器用 `uHeart / uTree / uOutro` 连续插值
- 每个粒子有独立 delay、twinkle、pointer influence、click ripple
- 同一套心形轮廓使用隐式爱心方程二分采样
- 树体约 52% 粒子组成五条螺旋枝带

优点：粒子的“身份”稳定、形变连续、初始化后无逐帧大数组分配、适合多形态扩展。  
限制：目前只有心/树/星尘三组形态，没有形态控制层，也没有音频、主题、文字或照片数据通道。

### 渲染与后处理

- 背景：单一大球体 shader，带渐变、轻微星云和噪点
- 星空/雨/流星/金色粒子/粒子文字均为独立 additive 层
- 后处理只有 Bloom + Vignette；没有 DOF、色差、镜头污渍或真正的 aurora layer
- 当前没有动态画质分档；只在初始化时按设备选择粒子数

### 音频

- `AmbientAudio` 使用 Web Audio 合成 pad + bell
- 默认静音，用户主动开启
- 没有 `AnalyserNode`、没有频谱分频、没有音频驱动 uniform
- 有声音开关，没有音量滑杆

### 许愿

当前已实现：

- 装饰阶段自动弹出中央许愿窗（最近一次已部署）
- 名字/愿望输入、72 字限制、`localStorage` 本地保存
- 打开弹窗时暂停主时间轴；提交/跳过后继续
- 提交后 3D 星光沿固定曲线飞向夜空
- 愿望文字显示在树顶上方
- 「再写一个愿望」入口

与前一条参考交互图仍有差距：

- 目前不是“点击树顶星星”触发，而是自动弹窗
- 星光起点固定，不是用户鼠标位置
- 没有愿望星绕树旋转
- 点击愿望星重新阅读愿望尚未实现
- 许愿完成后的树顶星增强/整树能量脉冲尚未正式实现

## 3. 功能盘点

| V2 要求 | 当前状态 | 处理策略 |
| --- | --- | --- |
| 粒子呼吸 | 部分已有树体呼吸/闪烁 | 扩展为音频与情绪驱动 |
| 树体内部能量流动 | 未实现 | 新增 shader 能量带 |
| 粒子螺旋轨迹 | 已有多条树体螺旋，但不是独立可切换轨迹 | 复用形态数据，不重写 |
| 树顶星能量脉冲 | 视觉上有星芒，没有愿望触发脉冲 | 新增 wish pulse uniform |
| 极光和星云 | 仅有简化星云背景 | 升级背景 shader |
| 前景/中景/远景 | 星空+主体，层次偏薄 | 新增轻量前景 bokeh |
| 电影级运镜 | 已有 dolly/指针/拖拽/缩放 | 增加 timeline 镜头关键帧 |
| Bloom + 景深 | 只有 Bloom + Vignette | 新增受控 DOF，移动端降级 |
| 鼠标磁场 | 已有 GPU 局部排斥 | 升级为可切换吸引/排斥 |
| 点击粒子爆散 | 有 ripple，但不是明显爆散 | 增加短时 burst + 回聚 |
| 拖动旋转 | 已实现 | 保留 |
| 多形态切换 | 未实现 | 新增形态控制器 |
| 照片球上传 | 未实现 | 新增本地文件纹理球 |
| 许愿星系统 | 部分实现 | 改成点击树顶星→鼠标起点飞入→绕树→可点击阅读 |
| Web Audio 频率分析 | 未实现 | 新增 AnalyserNode + 三频段 uniform |
| 五种视觉主题 | 未实现 | 新增主题 token + 颜色插值 |
| 音乐开关/音量 | 开关已有，音量没有 | 复用 audio 模块扩展 |
| PNG 截图 | 未实现 | 新增捕获模块 |
| WebM 录制 | 未实现 | 新增 MediaRecorder 模块 |
| 自定义祝福/署名 | 未实现 | 新增本地配置与合成层 |
| 分享贺卡 | 未实现 | 基于截图 + Canvas 2D 合成 |

## 4. 最值得优先解决的视觉短板

1. **没有形态切换**：目前体验结束在“圣诞树”，没有可持续玩下去的视觉目标。
2. **音频不参与画面**：已有的 Web Audio 与视觉是两条线。
3. **许愿交互未达到设计稿**：缺少树顶星点击、鼠标起点、绕树愿望星、回读。
4. **层次偏薄**：星空虽密，但缺少前景虚焦与极光/云层，景深也不存在。
5. **主题单一**：所有颜色写死在生成期，无法平滑换主题。
6. **缺少作品感**：不能导出/署名/生成分享贺卡。

## 5. 新功能对现有架构的影响

### 多形态切换

现有 `createParticleField` 只烘焙 heart/tree/scatter。建议：

- 新增独立 `shapeController`，不要塞进七个叙事 stage
- 保持同一份粒子 buffer 且固定 seed
- 为五角星、雪花、银河、MERRY CHRISTMAS 文字增加目标 attributes，或使用目标纹理
- 用 `uFormA/uFormB/uFormProgress` 在形态间连续插值
- 叙事结束后的“探索态”才开放形态切换，避免打断主线

### 音频分析

- 在 `AmbientAudio` 的 master 上加入 `AnalyserNode`
- 低/中/高频分别归一化后写入 `runtime.audio`
- shader 只读取少量 uniform，不逐帧遍历粒子
- 音频默认静音；只有用户开启后才启动分析

### 主题

- 现有颜色大多烘焙进粒子 attribute，需要增加 shader 级 tint
- 背景、Bloom、金色点缀、UI 同步主题 token
- 用 GSAP 插值颜色，避免硬切

### 照片球

- 本地 FileReader/object URL，不上传服务器
- 创建一个独立球体纹理层，加入场景资源清理
- 需要限制文件大小和异常图片处理

### 导出

- PNG 必须解决 `preserveDrawingBuffer` / 后处理合成后的画面捕获问题
- WebM 使用 `canvas.captureStream()` + `MediaRecorder`
- 分享贺卡建议用 Canvas 2D 合成截图、名字、愿望、署名和祝福
- 需处理移动端不支持录制编码的情况

## 6. 兼容性与风险

- WebGL2 已有 fallback；V2 新 shader 不能突破移动端 GPU 预算
- 音频分析需要用户手势；不能在页面加载时自动启动
- MediaRecorder 编解码在不同浏览器不一致，需能力检测
- 照片上传是本地隐私数据，不能上传服务器
- 多形态会提高顶点属性/纹理内存；必须先做性能基线再提高粒子数
- DOF、额外前景层、极光会增加 fill-rate；移动端必须可关闭
- 当前测试只有 8 项，V2 每个新功能都需要补充 Playwright 断言与截图

## 7. 审计结论

现有项目的核心基础是健康的：单一 GPU 粒子系统、统一时间轴、模块化场景、已有部署和测试。V2 不应重写这些模块，而应在它们之上增加：

1. 独立的形态状态与目标数据
2. 音频/主题统一运行时
3. 允许进入和退出的探索态
4. 许愿交互的完整闭环
5. 导出与个人化层

最大风险不是 Three.js 能力，而是功能量过大导致核心粒子系统被反复改动。建议按“先扩展数据与状态，再做视觉，再做音频主题，最后做导出”的顺序实施。
