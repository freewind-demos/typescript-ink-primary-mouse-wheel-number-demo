# typescript-ink-primary-mouse-wheel-number-demo

## 简介

验证 **Ink 在 primary buffer（主屏幕缓冲区）** 里，能否 **全局接收鼠标滚轮** 并改数字：滚轮上 → 数字变大，滚轮下 → 数字变小。**不要求**鼠标悬停在数字框上。

## 快速开始

### 环境要求

- Node.js 20+
- pnpm
- 支持 SGR 鼠标的终端（iTerm2 / WezTerm / Kitty / Windows Terminal）

### 运行

```bash
pnpm install
pnpm dev
```

## 注意事项

- 默认 `render(<App />)` **不用** `alternateScreen`，只占底部几行，不清 scrollback。
- Ink **没有内置滚轮 API**，需 stdout 写 `\u001B[?1000h\u001B[?1006h` 开启 SGR 鼠标，再在 `useInput` 里解析 button `64`（上滚）/`65`（下滚）。
- 本 demo **不做 hit test**：任意位置滚轮都会改数字，适合验证 primary buffer 下滚轮事件能否进 Ink。
- 界面会显示 `last wheel: up/down @ col,row`，方便对照终端上报坐标。
- **滚轮会被 Ink 程序吃掉**：开启 SGR 鼠标 + raw mode 后，滚轮先变成 escape 序列进 `useInput`，终端默认的 scrollback 滚动不会发生。本 demo 刻意利用这一点——滚轮只改数字，不滚历史输出；这正是 primary buffer 常驻 UI 常见需求。
- primary buffer 下若要做精确点击/hit test，坐标常错位；见 `typescript-ink-mouse-click-open-modal-default-screen-issue-demo`。

## 教程

### 1. primary buffer 是什么

终端有两块屏：**primary** 是你平时 shell 的历史输出区；**alternate** 是 vim/less 那种临时全屏。本 demo 留在 primary，上面的 scrollback 还在。

### 2. 滚轮怎么进 Ink

终端不会把滚轮当普通按键。开启 SGR 模式后，滚轮会变成 CSI 序列，例如 `[<64;12;5M`（上滚）和 `[<65;12;5M`（下滚）。`useInput` 的第一个参数 `input` 里可能带这些片段（有时 ESC 已被剥掉）。

### 3. 关键代码

- `src/mouseWheel.ts` — 开/关 SGR、解析 64/65、全局改数字
- `src/WheelNumber.tsx` — 纯展示数字
- `src/App.tsx` — primary 主界面，全局 `useInput` 收滚轮
- `index.tsx` — 入口，默认 primary buffer

滚轮方向与常见 scroll 一致：**64 = 向上滚 = 数字 +step**，**65 = 向下滚 = 数字 -step**。

### 4. 为什么终端 scrollback 不滚了

Ink 跑在 raw mode 时，stdin 上的输入（含 SGR 滚轮序列）由程序消费。程序在 `useInput` 里处理了 64/65，事件就不会继续交给终端做 scrollback 滚动。

这对 primary buffer 常驻 UI 往往是优点：

- 用户在终端任意位置滚轮，只驱动你的组件（本 demo 是改数字）
- 上面的 shell 历史不会被 accidental scroll 顶走
- 退出程序（`q`）并关闭 SGR 鼠标后，终端恢复默认滚轮行为

若你**同时**需要 scrollback 滚动和应用内滚轮，就要么缩小 SGR 捕获范围（hit test / alternate screen），要么用键盘滚动历史，不能指望同一颗滚轮两件事都做。
