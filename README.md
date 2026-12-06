# Particle Christmas Tree · 为你点亮一棵圣诞树

一个使用实时 WebGL 渲染的交互式粒子圣诞树。参考视频中的效果被拆解为七个连续动画阶段，由同一套 GPU 粒子系统在爱心、圣诞树、五种探索形态与结尾星尘之间连续形变，而不是切换模型或播放预渲染视频。

**在线体验：** <https://puling520.github.io/particle-christmas-tree/>  
**源码仓库：** <https://github.com/puling520/particle-christmas-tree>

![Decoration stage](docs/decoration.png)

| 爱心形成 | 圣诞树 | 结尾祝福 |
| --- | --- | --- |
| <img src="docs/heart.png" width="100%" /> | <img src="docs/tree.png" width="100%" /> | <img src="docs/ending.png" width="100%" /> |

| 写下名字与愿望 | 愿望星绕树飞行 | 重新阅读愿望 |
| --- | --- | --- |
| <img src="docs/wish-panel.png" width="100%" /> | <img src="docs/wish-orbit.jpg" width="100%" /> | <img src="docs/wish-read.jpg" width="100%" /> |

| 爱心形态 | 五角星 | 雪花 | 银河 | MERRY CHRISTMAS |
| --- | --- | --- | --- | --- |
| <img src="docs/form-heart.jpg" width="100%" /> | <img src="docs/form-star.jpg" width="100%" /> | <img src="docs/form-snowflake.jpg" width="100%" /> | <img src="docs/form-galaxy.jpg" width="100%" /> | <img src="docs/form-text.jpg" width="100%" /> |

| 极光 AURORA | 玫瑰 ROSE | 午夜 MIDNIGHT | 白金 PLATINUM | 主题与音量 |
| --- | --- | --- | --- | --- |
| <img src="docs/theme-aurora.jpg" width="100%" /> | <img src="docs/theme-rose.jpg" width="100%" /> | <img src="docs/theme-midnight.jpg" width="100%" /> | <img src="docs/theme-platinum.jpg" width="100%" /> | <img src="docs/theme-settings.jpg" width="100%" /> |

| 本地照片球 | 分享贺卡（1200×630） |
| --- | --- |
| <img src="docs/photo-sphere.jpg" width="100%" /> | <img src="docs/share-card.jpg" width="100%" /> |

## 效果亮点

- 深蓝黑星空、体积感星云、横向流星与 GPU 粒子雨
- 蓝白色发光粒子形成爱心，持续心跳、边缘闪烁，内部保留细小粒子
- 爱心连续散开并汇聚为蓝白色螺旋圣诞树
- 树顶星芒、由底向上缠绕树体的螺旋光带、树身闪烁与底部星尘
- 金色粒子、六只带蝴蝶结的礼物盒、粒子组成的「WQ 圣诞快乐 / 天天开心」
- 点击树顶星光打开许愿弹窗：写下名字和愿望，输入期间暂停时间轴
- 提交或跳过后，时间轴从暂停处继续；无后端、无公开愿望墙
- 金色许愿星从鼠标位置沿弧线飞向圣诞树，落点成为绕树飞行的愿望星
- 点击愿望星可重新阅读愿望，树顶星光与树体随之增亮回应
- 装饰阶段可让同一套粒子在圣诞树、爱心、五角星、雪花、银河、`MERRY CHRISTMAS` 之间连续形变
- 五套主题（冰蓝 / 极光 / 玫瑰 / 午夜 / 白金），粒子、背景、螺旋光带、金色粒子、树顶星与 UI 强调色同步过渡
- 开启声音后，Web Audio 频谱实时驱动树体呼吸、粒子尺度、星光与金色粒子的闪烁
- 本地上传照片生成绕树飞行的「记忆星球」；图片只在本机压缩保存，不上传
- 自定义祝福与署名，同步到装饰阶段、结尾祝福与分享贺卡
- 一键保存当前画面 PNG、录制 6 秒 WebM、生成 1200×630 分享贺卡
- `Merry Christmas` 渐显、结尾祝福与重播
- 播放 / 暂停 / 重播 / 重置视角 / 声音 / 交互开关
- 指针局部排斥、点击波纹、拖动视角、受限滚轮缩放
- 默认静音的程序化氛围音（Web Audio API，无外部音频素材）
- 一键分享：移动端系统分享面板，桌面端复制无参数净化链接
- Open Graph / Twitter Card 社交预览图与站点 manifest
- 响应式桌面 / 移动端布局，自动调整粒子密度与渲染分辨率
- 页面隐藏时暂停时间轴并停止渲染循环
- `prefers-reduced-motion`、加载状态、错误边界与 WebGL2 fallback
- Vercel / Netlify / Cloudflare Pages / GitHub Pages 部署配置

## 七阶段动画

| 阶段 | 时间（秒） | 内容 |
| --- | ---: | --- |
| `INTRO` | 0.0 | 星空渐入、流星、粒子雨开始 |
| `HEART_FORMATION` | 2.6 | 粒子从随机位置汇聚为爱心 |
| `HEART_HOLD` | 6.0 | 爱心心跳、边缘闪烁、雨幕持续 |
| `TREE_TRANSFORMATION` | 8.8 | 爱心连续形变为螺旋圣诞树 |
| `TREE_REVEAL` | 12.6 | 树顶星星与螺旋光带出现 |
| `DECORATION` | 15.4 | 金色粒子、礼物盒、侧边粒子文字、节日祝福、树顶许愿入口 |
| `OUTRO` | 20.4 | 许愿星光、树逐渐散开、淡出，露出结尾祝福 |

暂停是传输层状态，不会切断当前视觉阶段；恢复后从同一时间点继续。总时长约 25.6 秒。全部阶段参数集中在 `src/config/experience.ts` 的 `CUES` 中。

参考视频逐段分析见 [`reference/analysis/SHOT_BREAKDOWN.md`](reference/analysis/SHOT_BREAKDOWN.md)。

## 技术栈

- React 19 + TypeScript
- Vite 8
- Three.js
- React Three Fiber
- React Three Drei
- GSAP
- GLSL Shader
- React Three Postprocessing（Bloom / Vignette）
- Web Audio API（程序化氛围音）
- ESLint + TypeScript
- Playwright

## 快速开始

### 环境要求

- Node.js **22.12+**（建议 Node 24/26）
- npm 10+
- 支持 WebGL2 的现代浏览器（Chrome / Edge / Safari / Firefox），建议开启硬件加速
- Playwright 端到端测试默认使用本机已安装的 **Google Chrome**（`channel: 'chrome'`）

### 安装与本地启动

```bash
npm install
npm run dev
```

打开 <http://localhost:5173>。轻触任意位置开始。

### 生产构建

```bash
npm run build
npm run preview
```

构建产物位于 `dist/`。

### 质量控制命令

```bash
npm run lint
npm run typecheck
npm run build
npx playwright test
```

如果本机未安装 Chrome，可执行 `npx playwright install chromium`，并把 `playwright.config.ts` 中的 `channel: 'chrome'` 改为 `channel: 'chromium'` 或删除该行。

## 交互说明

| 操作 | 效果 |
| --- | --- |
| 轻触 / 点击开始页 | 开始播放完整时间轴 |
| 移动指针 | 局部粒子被轻微排斥；镜头产生克制视差 |
| 单击场景 | 产生局部粒子波纹 |
| 点击树顶星星 | 打开愿望输入弹窗，时间轴暂停 |
| 填写名字和愿望 | 提交后弹窗关闭，时间轴从暂停处继续 |
| 寄给星星 | 金色许愿星从点击位置沿弧线飞向树梢，落点成为愿望星 |
| 点击绕树愿望星 | 打开只读愿望卡片，树顶星光与树体轻微增亮回应 |
| 形态按钮 | 圣诞树 / 爱心 / 五角星 / 雪花 / 银河 / `MERRY CHRISTMAS` 连续形变 |
| 「返回」 | 粒子回到圣诞树，恢复故事时间轴 |
| 右上角调色盘 | 打开场景设置；切换主题、音量、照片球、祝福署名与导出 |
| 音量滑杆 | 开启声音后可调节；音量会保存在本机 |
| 上传照片 | 本机压缩为最长边 900px 的 JPEG，生成绕树记忆星球 |
| 保存 PNG | 下载当前 WebGL 画面（含后处理） |
| 分享贺卡 | 合成当前画面 + 主题 + 祝福 + 署名 + 愿望，下载 1200×630 PNG |
| 录 6 秒 WebM | `canvas.captureStream()` + `MediaRecorder` 录制当前画面 |
| 拖动 | 在限定角度内旋转视角 |
| 滚轮 | 在 0.9–1.12 倍范围内缩放 |
| 空格 | 暂停 / 继续 |
| `R` | 重新播放 |
| `C` | 重置视角 |
| 右上角控制条 | 暂停、重播、交互开关、重置视角、分享、声音开关 |
| 结尾「分享这一刻」 | 移动端打开系统分享面板，桌面端复制链接 |
| 结尾「再看一次」 | 回到完全一致的初始状态重播 |

声音默认关闭，点击右上角声音按钮后才会创建并播放程序化氛围音；这是为了遵守自动播放策略，也避免未经用户同意发出声音。声音开关和音量会保存在本机；若上次开启过声音，刷新后会在下一次点击 / 按键手势时恢复播放。

## 环境变量

复制 `.env.example` 为 `.env.local`，按需覆盖自动设备配置：

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `VITE_PARTICLE_SCALE` | `1` | 粒子数量倍率，范围 0.4–1.5；低性能设备可设为 `0.6` |
| `VITE_MAX_DPR` | 自动 | 限制 Canvas 像素比，范围 1–2；例如 `1.5` |
| `VITE_SITE_URL` | 空 | 部署后的公开域名，用于 canonical / OG 图片绝对地址；例如 `https://christmas.example.com` |
| `VITE_BASE` | `/` | Vite 资源基础路径；GitHub 项目页可设为 `/repo-name/` 或 `./` |

不设置粒子参数时，程序会依据移动端 / 屏幕宽度 / 逻辑核心数 / 设备内存自动选择粒子数量与 DPR。`VITE_SITE_URL` 对社交平台正确抓取分享预览图很重要。

## URL 调试参数

开发模式下可加快动画并直接进入某个时间点：

- `?autostart=1`：跳过开始页自动播放
- `?speed=2`：时间轴倍速，范围 0.25–4
- 例如：`http://localhost:5173/?autostart=1&speed=3`

开发模式还会在控制台暴露调试对象：

```js
window.__CHRISTMAS_TREE__.seek(17.5) // 跳到装饰阶段
window.__CHRISTMAS_TREE__.getSnapshot()
window.__CHRISTMAS_TREE__.getView()
```

生产构建不会暴露该调试入口。

## 项目结构

```text
src/
  animation/
    ExperienceController.ts      # 状态机、播放 / 暂停 / 重播 / 许愿 / 可见性
    buildExperienceTimeline.ts   # GSAP 总时间轴
  audio/
    AmbientAudio.ts              # Web Audio 程序化氛围音
  components/
    ExperienceControls.tsx       # 播放、分享、声音、交互、视角控制
    ErrorBoundary.tsx            # 场景错误边界
    FormDock.tsx                 # 六种粒子形态切换
    LoadingOverlay.tsx           # 加载状态
    SceneSettings.tsx            # 主题 / 音量 / 照片球 / 祝福 / 导出面板
    ShareToast.tsx               # 分享结果提示
    StarHotspot.tsx              # 树顶许愿点击热区
    WishPanel.tsx                # 名字 / 愿望输入框
    WishReadCard.tsx             # 愿望星只读卡片
    WishStarButton.tsx           # 跟随 3D 愿望星的点击热区
    WishBanner.tsx               # 星空中的愿望文字
    WebGLFallback.tsx            # 无 WebGL2 / 初始化失败 fallback
  config/
    experience.ts                # 颜色、尺寸、时间、礼物、粒子数量等集中参数
    forms.ts                     # 粒子形态 ID、标签与 shader 索引
    themes.ts                    # 五套主题 token 与 UI 强调色
  hooks/                         # 可见性、reduced-motion、外部状态、指针
  lib/
    export.ts                    # PNG / WebM / 分享贺卡导出
    image.ts                     # 本地图片校验、缩放与压缩
    random.ts                    # 确定性随机数
    share.ts                     # Web Share / 剪贴板分享 / 提示事件
    webgl.ts                     # WebGL2 能力检测
  scene/
    geometry/                    # 爱心 / 圣诞树坐标、文字点采样
    shaders/                     # 所有 GLSL 着色器
    MainParticles.tsx            # 爱心与圣诞树共用的单一 Points 粒子系统
    PointerInteraction.tsx       # 指针 / 点击到世界坐标的 GPU 交互
    Starfield.tsx                # 星空
    ParticleRain.tsx             # GPU 雨线
    MeteorShower.tsx             # 流星
    HeartAura.tsx                # 爱心内部蓝色光晕
    TreeRings.tsx                # 自底向上缠绕树体的螺旋光带
    TopStar.tsx                  # 树顶星芒
    GiftBoxes.tsx                # 礼物盒
    GoldDust.tsx                 # 金色粒子
    ParticleSideText.tsx         # 粒子文字
    PhotoSphere.tsx              # 本地照片生成的记忆星球
    WishFlight.tsx               # 许愿星光 / 尾迹
    WishOrbitStar.tsx            # 绕树飞行的愿望星
    NebulaBackground.tsx         # 星空背景与星云
    Scene.tsx                    # 场景装配、灯光、后期
    Experience.tsx               # Canvas 与指针手势入口
  store/
    formStore.ts                 # 形态切换、探索模式暂停 / 恢复
    personalizationStore.ts      # 祝福 / 署名 / 照片与 localStorage
    themeStore.ts                # 主题切换、颜色补间与持久化
    wishStore.ts                 # 名字 / 愿望状态与 localStorage
  App.tsx                        # 页面流程、键盘快捷键、UI 叠层
  styles.css                     # 开场 / 祝福 / 控件 / 响应式样式
tests/
  experience.spec.ts             # Playwright 流程测试
reference/
  reference.mp4                  # 用户提供的参考视频
  analysis/                      # 联系表、关键帧、逐段时间线
```

## 粒子系统设计

- **统一粒子系统**：爱心、圣诞树、五种探索形态与结尾星尘共用同一个 `THREE.Points`、同一个 `BufferGeometry` 和同一个 `ShaderMaterial`，只产生一次绘制调用。
- **连续插值**：每个粒子烘焙 `position`、`aHeart`、`aTree`、`aStar`、`aSnowflake`、`aGalaxy`、`aText`、`aScatter` 多组坐标，顶点着色器按 `uHeart`、`uTree`、`uOutro` 与 `uFormMorph / uFormBlend` 在 GPU 上插值。
- **独立属性**：位置、目标形态、颜色、大小、相位、闪烁速度、边缘权重和形变延迟均为独立 attribute。
- **有机过渡**：每个粒子有 `aDelay`，形成错落有致的汇聚与散开，而不是整体平移。
- **HDR 与 Bloom**：粒子颜色可超过 1.0，高亮核心会被 Bloom 捕捉，形成柔和的发光体积。
- **爱心轮廓**：使用隐式爱心方程 `(x² + y² − 1)³ − x²y³ = 0` 做极坐标二分，保证轮廓与内部填充一致。
- **螺旋树体**：约 52% 的树粒子排列在五条螺旋枝带上，其余填充锥体体积并加入不规则边缘扰动。
- **螺旋光带**：树体装饰使用一条自底部延伸到树顶的 3D 螺旋线，配合移动高光、金色基部和闪烁点。
- **许愿数据**：名字与愿望保存在本机 `localStorage`，不上传、没有后端；点击树顶星光打开输入窗并暂停时间轴，提交或跳过后继续。提交后金色星光从指针位置沿贝塞尔曲线飞向树梢，落点生成绕树飞行的愿望星。
- **GPU 交互**：指针和点击只更新少量 uniforms；局部排斥/波纹在顶点着色器中按距离衰减，不遍历 CPU 粒子数组。
- **音频频谱**：`AnalyserNode` 挂在 master 之后，每帧读取一次 512 点 FFT，平滑为 low / mid / high / energy / peak 五个值，只更新 uniforms；关闭声音时这些值平滑回零。
- **主题换色**：主题 token 驱动共享 `THREE.Color` 对象与 CSS 变量，GSAP 补间颜色而不是重建材质或粒子；刷新后从 `localStorage` 恢复。
- **照片球**：上传图片在浏览器内解码，缩放到最长边 900px 并重新编码为 JPEG，再映射到 shader 球体；纹理与材质随替换 / 移除释放。
- **导出**：Canvas 开启 `preserveDrawingBuffer`，PNG 直接读取 WebGL 最终画面；WebM 通过 `captureStream` 录制；分享贺卡在 1200×630 的 2D Canvas 上合成截图、主题、祝福、署名与愿望。
- **无逐帧分配**：`useFrame` 中只更新 uniform、缩放与变换；不在渲染循环内创建临时数组或几何体。

## 性能、无障碍与降级

- 桌面 / 平板 / 移动端分别使用 88k / 52k / 30k 粒子，星星、雨线、金色粒子数量同步降级。
- DPR 上限默认 1.9，移动端 1.65；可通过 `VITE_MAX_DPR` 进一步降低。
- 颜色、几何、材质全部只初始化一次。
- `visibilitychange` 时暂停 GSAP 时间轴，并将 Canvas 切换到 `frameloop="never"`，回到页面后恢复，不会出现时间跳跃。
- 移动端自动降低轨道环亮度、树顶星尺寸、金色侧边粒子位置，并隐藏侧边粒子文字以避免裁切。
- `prefers-reduced-motion` 下降低二次漂浮、树体旋转、星点漂移与镜头呼吸；雨和流星不渲染；核心形态转换仍完整保留。
- 无 WebGL2 时显示明确的 fallback 页面；场景初始化异常由 React Error Boundary 捕获。
- 控件使用可聚焦按钮、`aria-label` / `aria-pressed`，祝福文字位于可访问的 DOM 文本层。
- 低性能设备建议：
  ```env
  VITE_PARTICLE_SCALE=0.6
  VITE_MAX_DPR=1.25
  ```

性能采样（Chrome headless / NVIDIA RTX 5060 / 2026-12-06）：

| 视口 | 采样帧率 | p95 帧时间 | 最差帧 |
| --- | ---: | ---: | ---: |
| 1920×1080 DPR 1 | ~235 rAF/s（无头环境不锁垂直同步） | 4.3 ms | 83.3 ms（首帧抖动） |
| 390×844 DPR 2 | ~199 rAF/s（无头环境不锁垂直同步） | 8.4 ms | 33.4 ms |

V2 采样包含音频分析循环与 `preserveDrawingBuffer`；音频保持关闭。无头浏览器的 rAF 不受显示器刷新率限制，这组数据用于回归对比，不等同于真实设备体验。真实手机帧率仍需在目标设备上复测。

## 视觉参数调整

大部分效果都可以在 `src/config/experience.ts` 中调整：

- `PALETTE`：整体色调
- `TREE`：树高、底部半径、螺旋圈数与枝带数量
- `HEART`：爱心大小、轮廓粒子比例
- `SPIRAL`：树体螺旋光带的起止高度、圈数、半径与采样数量
- `GIFT_LAYOUT`：礼物盒位置、尺寸、颜色
- `CUES`：七阶段时间节点
- `DEVICE`：各档位粒子数量

光晕强度、Bloom 阈值和镜头在 `Scene.tsx`、`Experience.tsx` 与 `CameraRig.tsx` 中调整。

## 分享与部署

### 内置分享

右上角控制条和结尾祝福页都有分享入口：

- 移动端浏览器：调用系统分享面板（Web Share API）。
- 桌面端：复制去掉 `?query` / `#hash` 的干净链接，并显示「链接已复制」。
- 社交平台预览：`public/og-image.jpg` + Open Graph / Twitter Card 元数据。

部署后请在托管环境设置 `VITE_SITE_URL=https://你的域名`，让 canonical 和 OG 图片变成绝对地址。

### 快速局域网分享

同一 Wi-Fi 下可以让别人直接访问你的电脑：

```bash
npm run share:lan
```

终端会显示 `Network:` 地址，把它发给同网络的朋友即可。Windows 防火墙可能会弹出允许 Node.js 的提示。此方式不是公网部署，电脑关机后链接失效。

### 静态托管

这是一个纯静态前端项目，没有后端依赖：

1. 执行 `npm run build`。
2. 将 `dist/` 部署到任意静态托管。
3. 如果部署在子路径，设置 `VITE_BASE`，例如 GitHub Pages 项目页用 `/repo-name/`。

仓库已包含：

- `vercel.json`：Vercel 自动识别 Vite，构建命令 `npm run build`，输出 `dist/`。
- `netlify.toml`：Netlify 构建与缓存头配置。
- `public/_headers`：Cloudflare Pages / Netlify 可直接使用的缓存与安全头。
- `.github/workflows/deploy-pages.yml`：GitHub Pages 自动部署。

GitHub Pages 使用步骤：

1. 将项目推送到 GitHub 的 `main` 分支。
2. 在仓库 **Settings → Pages → Build and deployment** 中选择 **GitHub Actions**。
3. 推送后 workflow 会自动设置 `VITE_BASE` 和 `VITE_SITE_URL` 并部署。
4. 若使用自定义域名，把 `VITE_SITE_URL` 改成自定义域名。

当前线上版本即通过该 workflow 部署：

- 站点：<https://puling520.github.io/particle-christmas-tree/>
- 仓库：<https://github.com/puling520/particle-christmas-tree>
- GitHub Actions 最近一次部署：成功

部署后建议用社交平台的预览调试工具确认 `og:image` 可以访问。

## 验证记录

`npx playwright test` 当前 **11 项通过**：

1. 开始页出现并启动七个阶段
2. 从爱心一路播放到结尾祝福与重播
3. 点击树顶星星写愿望：打开输入框、暂停时间轴、提交后金色星光飞向树梢、提示条与愿望星出现，点击愿望星可重新阅读
4. 六种粒子形态连续切换，场景只创建一个 Canvas
5. 五套主题切换生效并持久化；开启声音后频谱能量上升，音量写入本机
6. 上传照片、修改祝福 / 署名并持久化；下载的 PNG / 贺卡 / WebM 文件签名与体积有效
7. 播放 / 暂停 / 交互开关 / 声音 / 拖动 / 滚轮缩放 / 重置视角
8. 分享按钮复制无参数链接并显示提示
9. `prefers-reduced-motion` 生效
10. WebGL2 不可用时的 fallback
11. 390×844 竖屏布局无横向溢出，爱心与装饰阶段完整可见

其他验证：

- `npm run lint`：通过，0 error / 0 warning
- `npm run build`：通过
- `npm run preview`：生产构建实际加载，控制台无错误
- GitHub Pages 线上版：Canvas 初始化、`data-ready`、分享按钮复制正确 URL、OG 图片绝对地址和控制台检查均通过
- 截图：`docs/`、`reference/analysis/`
- 任务状态与已知限制：`TASKS.md`

## 已知限制

- 参考视频末尾的平台结束卡不复刻，改为产品自己的祝福与重播页。
- 音频不沿用参考视频音轨；使用 Web Audio API 程序化生成，默认静音。
- 移动端支持单指拖动与点击；双指缩放未实现（规格中为可选）。
- 名字与愿望只保存在当前设备的 `localStorage`，没有后端或公开愿望墙；清理浏览器数据会删除本地愿望。
- 音频默认静音；频谱分析只在用户主动开启声音后运行。关闭声音时视觉回到默认呼吸节奏。
- 主题会改变粒子、背景、螺旋光带、金色粒子与树顶星的颜色；礼物盒保留参考视频中的固定彩色外观。
- 照片只保存在本机 `localStorage`；源图上限 14MB，处理后会缩放到最长边 900px。清理浏览器数据会移除照片。
- WebM 录制依赖 `MediaRecorder` 与 `canvas.captureStream()`；不支持时按钮会禁用。录制分辨率为当前画布分辨率。
- 「分享贺卡」生成并下载图片文件，不会自动发布到社交平台；链接分享仍使用右上角的分享按钮。
- 「保存 PNG」捕获 WebGL 场景本身，DOM 祝福文案和控件不会进入图片；需要带文字的画面请使用「分享贺卡」。
- 依赖 WebGL2；不支持时显示 fallback。
- 真实移动设备上的帧率仍需在目标机型上采样。
- GitHub Pages 站点是公开的；参考视频与提取帧因第三方版权原因未提交到公开仓库。

## 说明

- 所有画面均由实时 WebGL / GLSL 生成，没有使用参考视频或其他视频素材作为页面画面。
- `Merry Christmas` 使用随包内置的 Great Vibes 字体；中文使用系统衬线字体回退。
- 浏览器需要开启硬件加速以获得最佳效果。
- 项目根目录的规格文件（`PROJECT_SPEC.md`、`INTERACTION_SPEC.md` 等）保留为验收依据。
