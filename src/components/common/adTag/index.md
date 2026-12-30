# EnumTag

## 何时使用

用于展示枚举字段的 Tag。枚举源必须是 `{ key, name, color? }[]` 结构，组件根据 `v-model` 的 key 自动读取 `name` 和 `color`。支持单个 key 或 key 数组（多选）。

## 用法

```vue
<!-- 单值 -->
<AdTag
  v-model="row.status"
  :option-list="SALES_STATUS_MAP_LIST"
/>

<!-- 多选：传 key 数组，渲染多个 Tag -->
<AdTag
  v-model="row.specialMatters"
  :option-list="SPECIAL_ITEMS_MAP_LIST"
/>
```

## API

| 参数 | 类型 | 说明 |
|------|------|------|
| v-model | `string \| number \| boolean \| undefined \| null \| Array<string \| number \| boolean>` | 当前枚举 key；多选传 key 数组 |
| optionList | `readonly { key: string \| number \| boolean; name: string; color?: string }[]` | 枚举列表 |
| size | `'small' \| 'medium' \| 'large'` | Tag 尺寸，默认 `small` |
