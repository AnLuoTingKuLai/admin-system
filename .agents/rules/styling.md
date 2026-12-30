---
description: "通用样式规则，与是否引入 UnoCSS 无关"
globs: **/*.vue, **/*.scss, **/*.less, src/assets/**/*
alwaysApply: false
---

# 样式规则

> 本文件只含通用样式规则。**项目引入 UnoCSS 时（存在 `uno.config.ts` 或依赖中有 `unocss`），必须同时读取并遵循 `unocss.md`**，不得只按本文件写样式。

## 样式栈

- 全局样式用 Less，放在 `src/assets/global.less`。
- 全局基础样式、主题变量放 `src/assets/style`，不散落到页面组件。

## 使用优先级

- 简单样式优先用原子化工具类（项目引入 UnoCSS 时见 `unocss.md`）；未引入原子化方案的项目直接写 `<style scoped>`。
- 复杂交互态、伪元素、复杂动画、组件库深度覆盖，用 `<style scoped>` 或 Less。

## 类名命名（BEM，camelCase 版本）

- **Block 必须用小驼峰（camelCase）**：如 `esiSplitLayout`、`userInfoCard`；禁止 kebab-case（如 `user-info-card`）。
- **Element 用 `__`**：如 `esiSplitLayout__left`、`userInfoCard__header`；禁止 `-left`、`_header` 等写法。
- **Modifier 用单个 `-` 挂在完整类名后**：如 `esiSplitLayout__left-collapsed`；本规范不使用双短横 `--`。
- 类名必须语义化、无拼写错误，能表达结构或业务含义，不使用无意义缩写。
- 同一组件内禁止混用 camelCase 与 kebab-case；与其他命名习惯冲突时，以 camelCase Block 为准。
- Less / SCSS **禁止**使用 `&__` 简写 Element，必须写完整类名（如 `.esiSplitLayout__left`，不得写 `&__left`）。
- Modifier 同样禁止 `&--` / `&-` 简写，必须写 `&.完整类名`（如 `&.esiSplitLayout__left-collapsed`）。
- 允许在同一选择器内使用 `&:hover`、`&:focus` 等伪类/伪元素简写。
- 层级清晰，避免过深嵌套；优先平铺完整类名选择器。

```html
<div class="esiSplitLayout">
  <div class="esiSplitLayout__left esiSplitLayout__left-collapsed"></div>
  <div class="esiSplitLayout__right"></div>
</div>
```

```less
// ✅ 正确：完整类名
.esiSplitLayout {
  .esiSplitLayout__left {
    &.esiSplitLayout__left-collapsed {
    }
  }

  .esiSplitLayout__right {
  }
}

// ❌ 禁止：&__ / &-- 简写
.esiSplitLayout {
  &__left {
    &--collapsed {
    }
  }
}
```

## PC 后台布局

- 固定尺寸控件设稳定宽高，避免加载态导致布局抖动。
- 表格、表单、筛选区、侧边栏、顶部栏保持对齐清晰。
- 文本考虑换行、溢出和省略，不遮挡相邻内容。

## 组件库样式

- 优先用组件属性、主题变量或外层布局类调整。
- 覆盖内部样式时限定在当前组件作用域，不写大范围全局覆盖。
- 深度选择器只覆盖必要节点。

## 颜色

- 优先用项目变量、组件库主题变量或原子化工具类。
- 禁止多文件散落重复色值；可复用色值集中管理。
- 后台界面保持克制、清晰，不被单一高饱和色系支配。

## 维护

- 不引入无关样式体系。
- 不新增全局样式文件承载页面局部样式。
