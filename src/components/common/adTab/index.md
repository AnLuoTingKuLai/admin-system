# AdTab

## 何时使用

列表页/详情页的状态 Tab 页签。配置化渲染页签，内置数量徽标，替代各页面重复手写的 `a-tabs` + `v-for a-tab-pane` + `title` 插槽。

组件根节点就是 `a-tabs`，**所有 a-tabs 的 props（`type`、`size`、`position`、`editable` 等）和事件（`change`、`tab-click`、`delete` 等）直接透传**，用法与 a-tabs 一致。

## 用法

```vue
<!-- 基础：状态筛选 + 数量徽标 -->
<AdTab
  v-model:active-key="activeStatus"
  :tab-list="statusTabs"
  type="line"
  @change="onStatusTabChange"
/>
```

```ts
const statusTabs: AdTabItem[] = [
  { key: 'all', label: '全部' },
  { key: 'enabled', label: '已启用', count: 12 },
  { key: 'disabled', label: '已停用', count: 3 }
];
```

```vue
<!-- 直接消费系统 MAP_LIST（key/name）+ 接口计数，无需页面再 map 转换 -->
<AdTab
  v-model:active-key="queryForm.actionTab"
  :tab-list="ACTION_TAB_LIST"
  label-key="name"
  :count-map="actionCount"
  @change="onActionTabChange"
/>
```

```ts
const ACTION_TAB_LIST = [
  { key: 'all', name: '全部' },
  ...FUND_POOL_WARNING_ACTION_MAP_LIST
];
```

```vue
<!-- 自定义单个页签标题 -->
<AdTab
  v-model:active-key="activeStatus"
  :tab-list="statusTabs"
>
  <template #title="{ tab }">
    <a-badge :count="tab.count">{{ tab.label }}</a-badge>
  </template>
</AdTab>

<!-- 追加自定义 pane / 右侧扩展区 -->
<AdTab
  v-model:active-key="activeStatus"
  :tab-list="statusTabs"
>
  <a-tab-pane key="custom" title="自定义" />
  <template #extra>
    <a-button size="small">操作</a-button>
  </template>
</AdTab>
```

## API

| 参数 | 类型 | 说明 |
|------|------|------|
| v-model:active-key | `string \| number` | 当前激活页签 key |
| tabList | `readonly AdTabItem[]` | 页签配置列表 |
| labelKey | `string` | 页签文案字段，默认 `label`；系统 MAP_LIST 传 `name` |
| countMap | `Record<string \| number, number>` | 按 `tab.key` 取数量徽标，优先于项上的 `count` |
| 其他属性/事件 | 同 a-tabs | 全部透传 |

### AdTabItem

| 字段 | 类型 | 说明 |
|------|------|------|
| key | `string \| number` | 页签唯一标识 |
| label | `string` | 页签文案（可用 `labelKey` 改读 `name` 等） |
| count | `number` | 数量徽标；不传不展示，传 `0` 仍展示「0」；也可用 `countMap` |
| hideCount | `boolean` | 隐藏数量徽标，优先于 `count` / `countMap`（个别页签强制不展示数字时使用） |
| disabled | `boolean` | 是否禁用 |
| closable | `boolean` | 是否可关闭 |
| deletable | `boolean` | 是否可删除（editable 模式） |
| destroyOnHide | `boolean` | 隐藏时是否销毁内容 |

## 插槽

| 插槽 | 说明 |
|------|------|
| title | 自定义页签标题，作用域参数 `{ tab: AdTabItem }` |
| 默认 | 追加自定义 `a-tab-pane` 或页签内容 |
| extra | a-tabs 右侧扩展区 |
