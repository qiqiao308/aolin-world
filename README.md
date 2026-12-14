# 小小世界 · 创作者发布台

> 万物奥临 · Aolinu™ ｜「AI 全栈开发实习生（偏前端与交互落地）」居家实战测试题交付
> 题目：《「小小世界」Vibe Coding 创作者发布台与手机沙盒预览器》

一个纯前端、零依赖 UI 库的实现：左侧「傻瓜式 3 步」能力创建与门禁校验，右侧 **375 × 812 实时手机沙盒**，内置 2 个真正可玩的预设能力、四态调试切换与宿主 SDK 事件监听条。视觉语言严格落地同目录下的 `DESIGN.md`（Apple 设计分析令牌）。

![正常运行态](docs/preview-normal.png)

---

## 技术栈

| 项 | 选择 |
| --- | --- |
| 框架 | React 19 + TypeScript（`strict`，全量类型，无 `any`） |
| 构建 | Vite 8 |
| 样式 | 原生 CSS + CSS 变量令牌（无 Tailwind / 无组件库） |
| 设备框 | 纯 CSS + SVG，无 `react-device-bezels` 类依赖 |
| 持久化 | `localStorage`（草稿自动保存，刷新不丢） |

## 快速开始

```bash
npm install        # 安装依赖
npm run dev        # 本地开发：http://localhost:5173
npm run type-check # tsc --noEmit，零类型错误
npm run build      # tsc -b && vite build，产物在 dist/
npm run preview    # 预览生产构建
```

> 说明：Vite 的 `build` 只负责打包，类型检查需要单独跑。`package.json` 里已补上
> `"type-check": "tsc --noEmit -p tsconfig.app.json"`，交付前请以它为准。

---

## 已实现功能（对照题目）

### 一、左侧：三步创建与门禁

- **三步清晰流转**：① 基础信息 → ② 触发与玩法配置 → ③ 发布门禁校验。顶部步骤条可直接跳转，卡片可折叠，当前步高亮并显示完成状态。
- **状态不丢**：三步共用同一个 `CreatorForm` 对象，切步骤 / 折叠卡片都不会重置输入；草稿实时写入 `localStorage`。
- **必填精准定位**：点击「发布到小小世界 / 保存并发布」时，若门禁未过，自动跳到出问题的步骤、聚焦并高亮对应字段（抖动 + 红框 + 内联说明 + Toast）。
- **非法 JSON 兜底**：`JSON.parse` 的异常被收敛成 `ParseOutcome`，用内联错误条展示 **第 X 行第 Y 列 + 中文说明**，并把原生英文报错翻译成可读文案；页面不会白屏，手机框继续用「上一次有效配置」运行。
- **温和二次确认**：存在未保存改动时，重置草稿 / 套用模板都会弹出应用内对话框（不用 `alert` / `confirm`），可 ESC 或点击遮罩取消。
- **模板一键填入**：《今晚吃什么转盘》《AI 情绪语音胶囊》两份 JSON 模板，直接替换名称、简介、唤醒词与配置。
- **图标 / 主题色**：5 个主题色 + 6 个图标，主题色会同步到手机卡片的图标底色、转盘结果高亮等位置。

### 二、右侧：375 × 812 手机沙盒

- **严格尺寸**：屏幕 DOM 尺寸恒为 `375px × 812px`，外层只做视觉缩放（保证小屏笔记本也能整机可见），不引入任何设备模拟库。
- **实时联动**：左侧改名称 / 简介 / 分区 / 主题色 / 图标 / JSON 选项，右侧卡片与转盘即时变化。
- **《今晚吃什么转盘》**：`idle → spinning → result`。`transform: rotate()` + 3.4s 缓动，落点经角度计算精确停在中奖扇区；`transitionend`（含定时器兜底）后才进入 `result`，并依次上报 `spinStart` → `spinWheel` → `playVoice` → `setMood`。
- **《AI 情绪语音胶囊》**：`idle → recording → processing → streaming → done`。按住说话，松开后 0.8s 模拟延迟进入流式逐字返回；**每次按下先 `abort()` 上一次模拟请求**，旧结果绝不会覆盖新结果。
- **四态切换条**：正常 / 骨架屏（弱网）/ 报错态（含「重新加载」，点击回到正常态并上报 `requestRetry`）。骨架屏按真实页面结构占位（信息卡 → 预设页签 → 转盘 / 语音区），带扫光动画，加载完成不会跳版。**主题是独立开关**（☀ / 🌙），叠加在任意预览态上，不影响 `previewMode`。
- **宿主 SDK 事件条**：`emit(事件名, 参数)` + 毫秒级时间戳，实时滚动、最多保留 40 条、支持一键清空；事件参数按 `{ result: '火锅' }` 的可读形式渲染。

### 三、规范与加分项

- `npm run type-check` 与 `npm run build` 均零报错，`oxlint` 零 warning。
- 组件按功能分层：`components/Creator`（表单域）+ `components/Sandbox`（沙盒域）+ `components/ui`（原子件），状态集中在 `hooks/useCreatorState`。
- 加分项：**已实现模拟流式回复 + `AbortController` 快速连点中断旧请求**。

---

## 关键实现说明

### 1. 单一状态源 + 派生校验

```ts
interface CreatorForm {
  name: string; tagline: string; zone: ZoneId;
  themeColor: string; icon: string;
  wakeWords: string; playJson: string; step: CreatorStep;
}
```

`parse`、`errors`、`gates`、`firstIssue` 全部由 `useMemo` 从 `form` 派生，不存在“校验结果和表单不同步”的可能。
「最近一次有效配置」在 `setField('playJson', ...)` 里同步更新（而不是放到 `useEffect` 里再 setState），避免级联渲染。

### 2. 转盘落点算法

扇区 `i` 的中心角为 `i * span + span / 2`（自 12 点顺时针）。要让中奖扇区停在顶部指针：

```ts
const targetMod = (360 - (winner * span + span / 2)) % 360; // 目标绝对角度
const forward = rotationRef.current + 360 * 4;              // 至少转 4 圈
const next = forward + ((targetMod - (forward % 360) + 360) % 360);
```

### 3. 语音状态机与中断

```ts
abortRef.current?.abort();          // 每次开始前先中断上一轮
const controller = new AbortController();
timers.push(setTimeout(() => {
  if (controller.signal.aborted) return;   // 定时器回调二次校验
  setPhase('streaming');
  streamReply(controller);                 // 逐字定时器同样校验 signal
}, 800));
```

组件卸载时统一 `abort()` + 清理所有定时器，不会出现“切走页面还在打字”。

### 4. 设计语言（`DESIGN.md` → CSS 令牌）

| 令牌 | 值 | 用在哪 |
| --- | --- | --- |
| `--color-primary` | `#0066cc` | 唯一强调色：主按钮、链接、激活态、焦点环 |
| `--color-primary-on-dark` | `#2997ff` | 暗黑手机沙盒内的强调色 |
| `--color-ink` / `--color-ink-48` | `#1d1d1f` / `#7a7a7a` | 标题 / 次要说明 |
| `--color-parchment` | `#f5f5f7` | 右侧沙盒工作区、页脚、次级胶囊 |
| `--color-hairline` | `#e0e0e0` | 1px 卡片描边（不用阴影） |
| `--radius-sm / lg / pill` | `8 / 18 / 9999px` | 输入框 / 卡片 / 药丸按钮 |
| `--shadow-product` | `rgba(0,0,0,.22) 3px 5px 30px` | **仅**用于手机这台“实体产品” |
| 字体 | SF Pro Display / Text + system-ui 兜底 | 负字距标题，17px 正文节奏 |
| 交互 | `transform: scale(.95)` | 所有按钮按下的统一微交互 |

## 目录结构

```
src/
├── App.tsx                     # 组合页 + 发布门禁 / 二次确认 / Toast 编排
├── components/
│   ├── Creator/                # 左侧：StepCard / BasicInfo / PlayConfig / Gate / 确认弹窗
│   ├── Sandbox/                # 右侧：PhoneFrame / CapabilityPreview / Wheel / Voice / SDK 条 / 四态
│   ├── layout/AppHeader.tsx    # 全局黑色导航 + 磨砂子导航 + 步骤条
│   └── ui/                     # Icon / Toast
├── data/presets.ts             # 分区、主题色、图标、两份 JSON 模板、转盘色板
├── hooks/                      # useCreatorState / useSdkEvents / usePhoneScale
├── lib/                        # 配置解析与错误定位、事件参数格式化、颜色工具
├── styles/                     # tokens / base / creator / sandbox
└── types/creator.ts            # 全部领域类型（无 any）
```

## 响应式与适配

- ≥1100px：左右分栏，两列各自内部滚动，页面不出现外层滚动条。
- <1100px：自动堆叠为上下两栏。
- 手机框按视口高度在 `0.6 – 1` 之间缩放，屏幕尺寸本身不变；高度 <830px 时隐藏脚注保证整机可见。

## AI 协同纠偏复盘（交付物 ③）

 ChatGPT初版⽣成的视觉布局:

![Gemini_Generated_Image_4xo1m4xo1m4xo1m4](E:\vibe-coding\sj\Gemini_Generated_Image_4xo1m4xo1m4xo1m4.jpeg)

使用工具：**ChatGPT / WorkBuddy（DeepSeek 驱动）**，配合浏览器 DevTools 与 Playwright 截图核对。以下 4 处是 AI 初版明显不对、由我发现并手动修正的地方：

**① 手机壳被 flex 拉伸，屏幕“溢出”到外壳之外**
AI 初版把 `.phone` 直接放在 `display:flex` 的容器里，没写 `align-items`。默认 `stretch` 让外壳高度变成容器的 700px，而内部屏幕仍是 812px，于是屏幕下半截跑到黑色外壳外面，事件条悬浮在框外。
发现方式：截图看着“手机被截断”，于是 `eval` 量了 `getBoundingClientRect()`：`.phone` 高 590、`.phone__screen` 高 685 —— 外壳比屏幕还矮，立刻定位。
修正：给外壳显式 `width/height` 与 `align-items: flex-start`，外壳高度恒为 `812 + 9×2`，屏幕不再溢出。

**② 页面一打开就自动滚到底部，标题被吞掉**
AI 在 `CreatorPanel` 里对当前步骤卡调用了 `scrollIntoView`，本意是“高级感”。但 React StrictMode 下 effect 会执行两次，首次挂载即触发滚动，首屏直接丢掉「创建你的小小世界能力」标题。
发现方式：首屏截图顶部直接是「基础信息」卡片；`window.scrollY` / `scrollTop` 量到 164。
修正：把滚动改成幂等 —— 用 `lastScrolledStep` ref 记录上一次步骤，只有步骤**真的变化**才滚动，首屏永远停在顶部。

**③ 转盘结果与指针错位**
AI 计算落点时只用了 `winner * span`，漏掉扇区半角；指针停在扇区边界上，出现“显示吃火锅、指针却指着日料”的尴尬。
发现方式：连续点 5 次「开始」，把每次 `spinWheel` 的结果和截图里的指针位置对照，命中率明显不对。
修正：目标角度改为 `-(i * span + span / 2)`，并保留 4 圈整旋转与 `transitionend` + 定时器双保险。

**④ 骨架屏像“页面坏了”，而不是加载中**
AI 初版骨架态是 5 个互不相干的灰块：74px 卡片、148px hero、两根 12px 线，再加一个 `flex: 1` 填充块；底色直接用 `--screen-surface`（浅色下 `#f5f5f7`）。切到骨架态后，白底上的灰块几乎看不见，最后那块 `flex: 1` 又在事件条上方撑出几百像素空白，整体像白屏/排版失败，也看不出将要加载的是什么内容。
发现方式：点顶部「骨架屏」后截图，与「正常」态并排比对；最后一块灰色填充占满了事件条以上的剩余空间，而占位结构与真实页面的信息卡、页签、转盘完全对不上。
修正：重写 `SkeletonScreen`，接收当前 `preset`，按真实页面结构占位 —— 信息卡（图标 + 标题/描述/标签）、预设页签、转盘圆环 + 结果条，或麦克风 + 状态线 + 转录框；浅/暗主题分别提供 `--sk-base` / `--sk-sheen`（`#e4e4e9` / `#333336`），加入扫光动画并支持 `prefers-reduced-motion`。加载完成切回正常态时不会明显跳版。修正后效果见 `docs/preview-skeleton.png`。

此外还主动改掉了两处“AI 味”设计：四态切换原本被写成互斥页面（切暗黑会退出报错态），改为 `previewMode` + `isDark` 两个独立 state；工具栏标签在窄容器里被挤成竖排，改为按缩放比自动收起设备标注。

## 已知限制与后续

- 未接真实宿主 SDK：`emit` 目前只写入本地事件条，接入时替换 `useSdkEvents.emit` 即可。
- 语音为模拟流式（固定文案 + 打字机），未接入 ASR / TTS。
- 发布动作仅落到 `localStorage` 与本地事件，没有后端；真实上线需要开放平台的鉴权与审核接口。
