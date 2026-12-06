# 自主开发任务清单

> 更新时间：2026-12-06。只勾选实际执行并通过验证的任务。

## Phase 0 --- 侦察与规划

- [x] 检查项目目录和现有文件，避免覆盖。
- [x] 确认 `reference/reference.mp4` 可读取。
- [x] 检查 Node、npm、浏览器、WebGL 环境。
- [x] 提取关键帧/联系表，记录参考视频时间线。
  - `reference/analysis/contact-sheet.png`
  - `reference/analysis/SHOT_BREAKDOWN.md`
- [x] 写出具体实现计划、依赖选择和风险。
- [x] 向用户汇报计划并继续安全开发；未执行公开发布或付费操作。

## Phase 1 --- 项目骨架

- [x] 初始化 React + TypeScript + Vite。
- [x] 配置 lint、typecheck、build。
- [x] 建立模块化目录。
- [x] 创建全屏 Canvas、加载状态和错误边界。
- [x] 建立可复现随机 seed 和集中配置。

## Phase 2 --- 场景基础

- [x] 星空背景与多层星点。
- [x] 流星。
- [x] 粒子雨/漂浮粒子。
- [x] 摄像机、色彩和基础光照。
- [x] 截图并与参考关键帧对照。

## Phase 3 --- 核心粒子形态

- [x] 粒子缓冲区和 ShaderMaterial。
- [x] 爱心坐标生成与采样。
- [x] 圣诞树螺旋/分层坐标生成。
- [x] 树顶星光。
- [x] 同一粒子集合连续形态转换。
- [x] 固定 seed 重播一致。

## Phase 4 --- 时间轴与视觉打磨

- [x] 单一动画状态机/master timeline。
- [x] 参考视频中实际出现的装饰与文字。
- [x] Bloom/后处理和动态层次。
- [x] 调整构图、粒子密度、颜色、节奏。
- [x] 将独立轨道环改为自底向上缠绕到树顶的螺旋光带。
- [x] 输出各阶段截图并复核（`docs/`、`reference/analysis/`）。

## Phase 5 --- 交互

- [x] 指针扰动（GPU uniform 局部排斥）。
- [x] 点击脉冲/粒子爆散与回归（独立于主时间轴）。
- [x] 拖动旋转/视差。
- [x] 有限滚轮缩放。
- [x] 播放、暂停、重播、重置视角。
- [x] 点击树顶星光打开名字 / 愿望输入弹窗，输入时暂停主时间轴。
- [x] 提交 / 跳过后从暂停处继续时间轴。
- [x] 提交后金色许愿星从指针位置沿贝塞尔曲线飞向树梢。
- [x] 落点生成绕树飞行的愿望星，点击可打开只读愿望卡片。
- [x] 阅读愿望时树顶星光与树体粒子轻微增亮回应。
- [x] 名字与愿望显示在星空背景中，并提供「再写一个愿望」。
- [x] 移动端触摸映射和交互降级（单指拖动/点击；双指缩放未实现）。

## Phase 6 --- 完成与交付

- [x] 响应式布局。
- [x] 音频（默认静音、用户主动开启，程序化氛围音）。
- [x] `prefers-reduced-motion`。
- [x] 低性能设备降级和 WebGL fallback。
- [x] 一键分享（Web Share / 剪贴板）与社交预览元数据。
- [x] Playwright 核心流程测试（V1 基线 8 项，V2 扩展到 11 项）。
- [x] lint/typecheck/build 全通过。
- [x] README、`.env.example`、`.gitignore` 完整。
- [x] 本地预览生产构建。
- [x] 部署配置：Vercel / Netlify / Cloudflare Pages / GitHub Pages。
- [x] 已发布到 GitHub Pages：<https://puling520.github.io/particle-christmas-tree/>
- [x] 公网源码仓库：<https://github.com/puling520/particle-christmas-tree>
- [x] 部署方案说明（见 README）。
- [x] 已知问题和性能数据记录。

## V2 Phase 1 --- 多形态粒子系统

- [x] 建立独立 `formStore`，形态切换不重启动画时间轴。
- [x] 新增爱心、五角星、雪花、银河、`MERRY CHRISTMAS` 五组目标坐标。
- [x] 同一套 `THREE.Points` / `BufferGeometry` / `ShaderMaterial` 内连续插值。
- [x] 形态切换时淡出树体装饰（光带、礼物、金色粒子、侧边文字、树顶星）。
- [x] 左下角形态坞与「返回」按钮，支持键盘操作。
- [x] 桌面 / 移动端形态切换截图复核，无控制台错误。

## V2 Phase 2 --- 完整许愿流程

- [x] 移除自动弹出许愿窗，改为树顶星光点击入口。
- [x] 许愿表单记录指针位置，提交后星光从该位置起飞。
- [x] 金色彗星头 + 尾迹飞行至树梢落点。
- [x] 愿望星绕树飞行，DOM 热区跟随 3D 投影位置。
- [x] 只读愿望卡片，可关闭或继续写下一个愿望。
- [x] 阅读愿望时 `runtime.wish` 脉冲驱动树顶星与粒子增亮。
- [x] 提交后主时间轴自动继续，探索形态下隐藏故事文案。

## V2 Phase 3 --- 音频频谱与五主题

- [x] `AmbientAudio` master 后接入 `AnalyserNode`（512 点 FFT）。
- [x] 输出平滑后的 low / mid / high / energy / peak，关闭声音时回到零。
- [x] 频谱驱动树体呼吸、粒子尺度、螺旋光带、金色粒子与树顶星闪烁。
- [x] 右上角场景设置面板：五套主题 + 音量滑杆。
- [x] 冰蓝 / 极光 / 玫瑰 / 午夜 / 白金主题，粒子、背景、光带、树顶星与 UI 强调色过渡。
- [x] 主题与音量 / 声音开关持久化到本机。
- [x] 刷新后主题恢复；声音在下一次用户手势时恢复（遵守自动播放策略）。
- [x] Playwright：主题切换、持久化、音频能量上升、音量保存。
- [x] 五套主题与设置面板真实浏览器截图（`docs/theme-*.jpg`）。

## V2 Phase 5 --- 照片球与个人化

- [x] 本地上传照片，浏览器内校验格式与 14MB 上限。
- [x] 最长边 900px、JPEG 0.84 压缩，避免塞满存储。
- [x] 照片映射到绕树飞行的记忆星球，带主题色光环与呼吸浮动。
- [x] 替换 / 移除照片，纹理与材质正确释放。
- [x] 自定义祝福（48 字）与署名（20 字），同步到装饰文案、结尾祝福。
- [x] 祝福 / 署名 / 照片持久化到本机，刷新后恢复。
- [x] 照片球只在树出现后显示，形态探索时自动淡出。

## V2 Phase 6 --- 导出与分享

- [x] 保存当前 WebGL 画面 PNG（含后处理）。
- [x] `canvas.captureStream()` + `MediaRecorder` 录制 6 秒 WebM，检测编码支持。
- [x] 1200×630 分享贺卡：画面 + 主题 + 祝福 + 署名 + 愿望 + 日期。
- [x] 导出文件名包含主题与日期。
- [x] 导出过程不改变时间轴；失败时通过 share toast 提示。
- [x] Playwright：上传 / 持久化、PNG 签名、贺卡 PNG 签名、WebM EBML 签名。

## 实际验收命令与结果

| 命令 | 结果 |
| --- | --- |
| `npm run lint` | 通过，0 error / 0 warning |
| `npm run build` | 通过，`dist/` 生成成功 |
| `npx playwright test` | 11 passed（桌面、移动、形态切换、主题 / 音频、许愿 / 阅读、照片球、PNG / 贺卡 / WebM 导出、控制、分享、重播、WebGL fallback、reduced-motion） |
| GitHub Actions `Deploy to GitHub Pages` | 成功，线上站点可访问 |
| `npm run preview` + 浏览器检查 | 生产构建可加载，无控制台错误 |
| 性能采样（V2） | RTX 5060 / Chrome headless：1920×1080 约 235 rAF/s（p95 4.3 ms），390×844@2x 约 199 rAF/s（p95 8.4 ms）；含音频分析采样与 preserveDrawingBuffer，无头环境不锁垂直同步，数值用于回归对比 |

## 已知限制

1. 参考视频末尾的抖音平台结束卡不复刻，改为产品自己的祝福与重播页。
2. 音频不沿用参考视频音轨；使用 Web Audio API 生成氛围垫音与钟声，默认静音。
3. 移动端已实现单指拖动、点击脉冲；双指缩放未实现（规格中为可选）。
4. 依赖 WebGL2；不支持时会显示可访问的 fallback 页面。
5. Playwright 默认使用本机 Chrome（`channel: 'chrome'`）。
6. 实际移动机型的帧率尚未在真实手机上采样；当前使用 Chrome 无头环境与自动降级策略。
7. GitHub Pages 站点为公开站点；参考视频与提取帧因第三方版权原因未提交到公开仓库。
8. 名字 / 愿望仅保存在本机 `localStorage`，没有后端、账户系统或公开愿望墙；清理浏览器存储会删除本地愿望。
9. 形态切换目前只在装饰 / 结尾阶段开放，避免探索模式与前置剧情阶段争抢粒子状态。
10. 愿望星热区通过屏幕投影跟随 3D 星体；极窄屏幕下表单位置仍以 3D 实际投影为准。
11. 音频必须由用户主动开启；刷新后即使记住开关状态，也需一次点击 / 按键手势才能恢复播放。
12. 主题不改变礼物盒的固定彩色外观，以保留参考视频的装饰识别度。
13. 照片与贺卡文字保存在本机 `localStorage`；清理浏览器数据会丢失。
14. WebM 依赖 `MediaRecorder` / `captureStream`，Safari 等浏览器可能不支持，按钮会自动禁用。
15. 分享贺卡为 PNG 下载，不会自动发布到社交平台；「保存 PNG」只含 WebGL 场景，不含 DOM 文案。
16. 电影级 DOF、极光带 shader 与时间轴运镜属于 Phase 4，本轮未实现。

## 截图

- `docs/start.png`
- `docs/heart.png`
- `docs/tree.png`
- `docs/decoration.png`
- `docs/ending.png`
- `docs/form-*.jpg`
- `docs/wish-orbit.jpg`、`docs/wish-read.jpg`
- `docs/theme-*.jpg`、`docs/theme-settings.jpg`
- `docs/photo-sphere.jpg`、`docs/share-card.jpg`
- 本地参考联系表与关键帧（`reference/analysis/contact-sheet.png`、`frame_*.jpg`，仅本地保留，不提交公开仓库）
