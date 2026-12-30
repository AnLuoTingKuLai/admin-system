# AdTitle 标题组件

> AI 提示：详情页、表单区域等场景中需要展示带蓝色竖线装饰的主标题时使用，支持最右侧操作或扩展插槽。

## 何时使用

| 场景 | 是否使用 |
|------|---------|
| 详情页区域标题（基础信息、展示资料等） | ✅ |
| 表单分组标题（可带右侧操作按钮） | ✅ |
| 页面级标题（用 PageHeader） | ❌ |

## 组件描述

- 路径：`src/components/common/adTitle/index.vue`
- 全局注册名：`AdTitle`（模板中直接使用，无需 import）
- 用途：统一详情页、表单区域的标题样式：左侧蓝色竖线 + 标题文字 + 右侧可选操作插槽。

## 用法

```vue
<!-- 基础用法 -->
<AdTitle>基础信息</AdTitle>

<!-- 通过 prop 传入标题 -->
<AdTitle title="演职人员" />

<!-- 带右侧操作按钮/说明 -->
<AdTitle title="包含定价方案">
  <template #right>
    <a-button type="primary" size="small">选择方案</a-button>
  </template>
</AdTitle>
```

## API

| 参数名 | 描述 | 类型 | 默认值 |
|--------|------|------|--------|
| title | 标题文本（也可通过 default slot 传入） | string | `''` |

## Slots

| 插槽名 | 描述 |
|--------|------|
| default | 自定义标题内容，覆盖 title prop |
| right | 最右侧操作区域插槽|
