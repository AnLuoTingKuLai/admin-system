# AdDetail 详情描述组件

基于 Arco Descriptions 的配置化只读详情展示组件：通过 `data` + `items` 配置驱动渲染，替代页面内手写 `v-for` 的 `a-descriptions`。参考 zm-detail 裁剪而来——不含弹窗、不含 CRUD/数据请求，数据由使用方传入，组件只做格式化与渲染。

已全局注册，模板中直接使用 `<AdDetail>`，无需 import。

## 功能特性

1. **配置驱动**：`items` 声明字段、标签、占位格数，组件自动渲染描述列表
2. **空值兜底**：字段为 `null` / `undefined` / `''` 时展示 `--`；可用 `item.value` 配置字段默认值
3. **格式化**：`item.formatter(value, data)` 自定义展示文案（枚举映射、单位拼接、多字段组合等）
4. **自定义内容**：`item.slot` 指定插槽名，渲染同名插槽（链接、图片等复杂内容）
5. **枚举 Tag**：`item.type = 'tag'` + `config.optionList` 内置渲染 AdTag，无需页面手写插槽
6. **链接跳转**：`item.type = 'link'` + `config.link`（`name` / `path` + `query` / `params`），query 值写 data 字段名
7. **动态隐藏**：`item.hidden` 支持函数，按数据动态隐藏字段（如某枚举值下不展示对应字段）
8. **分组展示**：`groups` + 每组 `items` 把字段拆成多个带标题的 descriptions，每组可单独覆盖 column 等配置

`type` 为公共字段（`AdDetailItemType`）；`config` 形状由 `AdDetailConfigMap[type]` 映射，扩展新 type 时只改映射表。

## 使用场景

- 详情抽屉 / 详情页内的只读字段展示（合同、影片、影院分组等）
- 审批详情中按业务分块的字段展示

## 基础用法

```vue
<template>
  <AdDetail :data="detailData" :items="DETAIL_ITEMS" />
</template>

<script setup lang="ts">
import type { AdDetailItem } from '@/types';

const detailData = ref({});

const DETAIL_ITEMS: AdDetailItem[] = [
  { field: 'name', label: '名称' },
  { field: 'code', label: '编码' },
  // type=tag：枚举放 config.optionList，组件内渲染 AdTag
  { field: 'status', label: '状态', type: 'tag', config: { optionList: STATUS_MAP_LIST } },
  // type=link：config.link 声明 name + query/params（值为 data 字段名，`$value` 表示当前 field）
  {
    field: 'partnerUnitName',
    label: '已创建客户',
    type: 'link',
    config: {
      link: {
        name: 'customerList',
        query: { keyword: 'partnerUnitName' }
      }
    }
  },
  { field: 'createTime', label: '创建时间', formatter: (value) => formatTime(value) },
  { field: 'remark', label: '备注', span: 2 }
];
</script>
```

复杂内容插槽（`item.slot` 指定插槽名，作用域 `{ value, data, item }`）：仅图片、组合展示等非 Tag/链接场景再使用。

```vue
<AdDetail :data="detailData" :groups="[{ items: DETAIL_ITEMS }]">
  <template #extraCell="{ data }">
    <!-- 复杂自定义内容 -->
  </template>
</AdDetail>
```

## 分组用法

`groups` 声明分组，`item.group` 归属分组；未配置 `group` 或未匹配到分组的字段归入默认组（最前，`title` prop 作为其标题），空分组不渲染：

```vue
<template>
  <AdDetail :data="detailData" :items="DETAIL_ITEMS" :groups="DETAIL_GROUPS" title="基本信息" />
</template>

<script setup lang="ts">
import type { AdDetailGroup, AdDetailItem } from '@/types';

const DETAIL_GROUPS: AdDetailGroup[] = [
  { name: 'finance', title: '结算与开票规则' },
  // 分组可单独覆盖 descriptions 配置（与整组配置合并，分组优先）
  { name: 'terms', title: '核心条款', descriptions: { column: 1 } }
];

const DETAIL_ITEMS: AdDetailItem[] = [
  { field: 'name', label: '名称' }, // 默认组（基本信息）
  { field: 'settleType', label: '结算方式', group: 'finance' },
  { field: 'clause', label: '特殊事项', group: 'terms' }
];
</script>
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| data | Record<string, any> | {} | 详情数据 |
| items | AdDetailItem[] | [] | 详情项配置列表 |
| groups | AdDetailGroup[] | [] | 分组配置 |
| title | string | - | 默认组的标题（descriptions 的 title） |
| column | number \| Record<string, number> | 2 | 每行放置的数据个数，支持响应式配置如 `{ xs: 1, md: 2 }` |
| layout | 'horizontal' \| 'vertical' \| 'inline-horizontal' \| 'inline-vertical' | - | 排列方式 |
| align | 'left' \| 'center' \| 'right' \| { label?, value? } | - | 文字对齐位置 |
| size | 'mini' \| 'small' \| 'medium' \| 'large' | - | 大小 |
| bordered | boolean | true | 是否显示边框 |
| labelStyle | CSSProperties | - | 数据标签的样式 |
| valueStyle | CSSProperties | - | 数据内容的样式 |
| tableLayout | 'auto' \| 'fixed' | - | 描述表格的 layout-fixed，fixed 时宽度均分 |

## AdDetailItem

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| field | string | - | 数据字段名（必填） |
| label | string | - | 标签文本 |
| span | number | 1 | 占用的格子数（一行总格数为 column） |
| group | string \| number | - | 分组标识，对应 groups 的 name；未匹配时归入默认组 |
| hidden | boolean \| ((data) => boolean) | false | 是否隐藏，函数形式按数据动态判断 |
| value | any | - | 字段默认值：data 中该字段为 undefined / null 时使用 |
| formatter | (value, data) => any | - | 格式化展示值 |
| symbol | string | - | 展示值后缀符号/单位；有有效展示值时拼接在 formatter 结果后，如 `3` + `年` → `3年` |
| type | AdDetailItemType（`'text' \| 'thousand' \| 'tag' \| 'link'`） | text | 公共展示类型字段 |
| config | `AdDetailConfigMap[type]` | - | 由 type 映射的配置；`tag` / `link` 必填，`text` 无 config |
| slot | string | - | 自定义内容插槽名，优先级高于 type / formatter |

### AdDetailConfigMap（type → config）

| type | config 形状 |
|------|-------------|
| tag | `{ optionList: readonly AdTagOption[] }` |
| link | `{ link: AdDetailLinkConfig; linkText?: string \| ((value, data) => string) }` |

> type='thousand' 不需要 config，直接把可解析数字渲染为千位分隔格式。

### AdDetailLinkConfig

| 属性 | 类型 | 说明 |
|------|------|------|
| name | string | 路由 name，与 path 二选一 |
| path | string | 站内 path 或 http(s) 外链，与 name 二选一 |
| params | Record\<string, string\> | 路由 params；value 为 data 字段名，或 `$value`（当前 field） |
| query | Record\<string, string\> | 路由 query；取值规则同 params；任一映射值为空则不可点 |

取值优先级：`slot` → `type=tag` / `type=link` → `data[field]` → `item.value`（默认值）→ `formatter` → `symbol` 后缀 → 空值兜底 `-`。

## AdDetailGroup

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| name | string \| number | - | 分组标识（必填，与 item.group 对应） |
| title | string | - | 分组标题 |
| descriptions | AdDetailDescriptionsProps | - | 该分组的 descriptions 配置，与整组配置合并（分组优先） |

## Slots

| 插槽名 | 作用域 | 说明 |
|--------|--------|------|
| 由 item.slot 指定 | { value, data, item } | 自定义该项展示内容 |
| label | { item, data } | 自定义字段 label 渲染（默认渲染 item.label；可用于追加「已修改」等标记） |
