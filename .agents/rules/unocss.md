---
description: "UnoCSS 使用规则，仅适用于引入 UnoCSS 的项目"
globs: **/*.vue, uno.config.ts
alwaysApply: false
---

# UnoCSS 规则

> 仅当项目引入 UnoCSS 时适用；通用样式规则见 `styling.md`。

## 引入与配置

- 原子化样式用 UnoCSS（`virtual:uno.css` 在 `src/main.ts` 引入）。
- preflights 已关闭，避免和 Arco Design Vue、本地 ad 组件冲突。
- 不随意新增 preset、shortcut、rule。
- 改 UnoCSS 配置后验证 `yarn build` 是否正常。

## 使用优先级

- 简单样式（布局、间距、尺寸、颜色、字体、flex/grid）优先用 UnoCSS 工具类，不写 `<style>`。
- UnoCSS 工具类超过 `3个` 使用 `<style>`。
- 复杂交互态、伪元素、复杂动画、组件库深度覆盖，再用 `<style scoped>` 或 Less。

## 写法

- 工具类直接写在 `class` 中，从布局到视觉顺序清晰。
- 重复出现的长类组合且有明确业务语义，封装成组件或局部类。
- 不滥用 `@apply`；不复用 stable 的语义不要抽。
