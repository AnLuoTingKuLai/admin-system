# AdPageHeader 页面标题栏

> AI 提示：业务页需要「页面标题 + 操作按钮」时使用；布局已不展示面包屑（顶栏为一级菜单），此处不要再放 `AdMenuBreadcrumb`。

## 何时使用

| 场景 | 是否使用 | 插槽 |
|------|---------|------|
| 列表页标题 + 右侧「新增」按钮 | ✅ | `#header-right` |
| 详情页仅展示标题 | ✅ | 无 |
| 标题旁放 Tab 或中间筛选 | ✅ | `#header-center` / `#header-left` |

## 组件描述

- 路径：`src/components/common/adPageHeader/index.vue`
- 全局注册名：`AdPageHeader`（模板中直接使用，无需 import）
- 用途：统一页面顶部布局：左侧标题 + 可选左/中/右三个插槽区域。

## 用法

```vue
<!-- 标题自动取自当前路由 meta.title -->
<AdPageHeader>
  <template #header-right>
    <a-button type="primary" @click="onAdd">新增用户</a-button>
  </template>
</AdPageHeader>

<!-- 外部传入标题覆盖路由默认标题 -->
<AdPageHeader title="自定义标题" />

<!-- 隐藏标题，仅使用插槽 -->
<AdPageHeader :show-title="false" />
```

## Props

| 参数名 | 描述 | 类型 | 默认值 |
|--------|------|------|--------|
| title | 页面标题文案；传入时优先展示，未传时取路由 `meta.title` | string | — |
| showTitle | 是否展示标题区域 | boolean | `true` |

## 插槽

| 插槽名 | 描述 |
|--------|------|
| header-left | 标题右侧扩展区域 |
| header-center | 中间区域（flex 居中） |
| header-right | 右侧操作区域（常放「新增」等按钮） |
