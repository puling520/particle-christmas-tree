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
- [x] 装饰阶段自动弹出中央名字 / 愿望输入框，输入时暂停主时间轴。
- [x] 提交 / 跳过后从暂停处继续时间轴。
- [x] 提交后 3D 许愿星光沿贝塞尔曲线飞向星空。
- [x] 名字与愿望显示在星空背景中，并提供「再写一个愿望」。
- [x] 移动端触摸映射和交互降级（单指拖动/点击；双指缩放未实现）。

## Phase 6 --- 完成与交付

- [x] 响应式布局。
- [x] 音频（默认静音、用户主动开启，程序化氛围音）。
- [x] `prefers-reduced-motion`。
- [x] 低性能设备降级和 WebGL fallback。
- [x] 一键分享（Web Share / 剪贴板）与社交预览元数据。
- [x] Playwright 核心流程测试（8 项通过）。
- [x] lint/typecheck/build 全通过。
- [x] README、`.env.example`、`.gitignore` 完整。
- [x] 本地预览生产构建。
- [x] 部署配置：Vercel / Netlify / Cloudflare Pages / GitHub Pages。
- [x] 已发布到 GitHub Pages：<https://puling520.github.io/particle-christmas-tree/>
- [x] 公网源码仓库：<https://github.com/puling520/particle-christmas-tree>
- [x] 部署方案说明（见 README）。
- [x] 已知问题和性能数据记录。

## 实际验收命令与结果

| 命令 | 结果 |
| --- | --- |
| `npm run lint` | 通过，0 error / 0 warning |
| `npm run build` | 通过，`dist/` 生成成功 |
| `npx playwright test` | 8 passed（桌面、移动、控制、音频、分享、重播、WebGL fallback、reduced-motion） |
| GitHub Actions `Deploy to GitHub Pages` | 成功，线上站点可访问 |
| `npm run preview` + 浏览器检查 | 生产构建可加载，无控制台错误 |
| 性能采样 | RTX 5060 / Chrome headless：1920×1080 与 390×844@2x 均约 240 rAF/s，最差帧约 5.1 ms（无头环境不锁垂直同步，数值用于回归对比，不代表真实显示器结果） |

## 已知限制

1. 参考视频末尾的抖音平台结束卡不复刻，改为产品自己的祝福与重播页。
2. 音频不沿用参考视频音轨；使用 Web Audio API 生成氛围垫音与钟声，默认静音。
3. 移动端已实现单指拖动、点击脉冲；双指缩放未实现（规格中为可选）。
4. 依赖 WebGL2；不支持时会显示可访问的 fallback 页面。
5. Playwright 默认使用本机 Chrome（`channel: 'chrome'`）。
6. 实际移动机型的帧率尚未在真实手机上采样；当前使用 Chrome 无头环境与自动降级策略。
7. GitHub Pages 站点为公开站点；参考视频与提取帧因第三方版权原因未提交到公开仓库。
8. 名字 / 愿望仅保存在本机 `localStorage`，没有后端、账户系统或公开愿望墙；清理浏览器存储会删除本地愿望。

## 截图

- `docs/start.png`
- `docs/heart.png`
- `docs/tree.png`
- `docs/decoration.png`
- `docs/ending.png`
- 本地参考联系表与关键帧（`reference/analysis/contact-sheet.png`、`frame_*.jpg`，仅本地保留，不提交公开仓库）
