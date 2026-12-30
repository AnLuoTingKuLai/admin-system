# AdSearch 查询筛选区

> AI 提示：页面顶部查�?筛选区一律用 `<AdSearch>`（替�?`ad-new-advance-query`），不要手写 `a-form` + 栅格 + 按钮组�?

## 何时使用

| 场景 | 是否使用 |
|------|---------|
| 列表页顶部的查询/筛选表�?| �?使用 |
| 弹窗、抽屉内的编辑表�?| �?�?`a-form` |

## 组件描述

- 路径：`src/components/common/adSearch/index.vue`
- 全局注册名：`AdSearch`（模板中直接使用，无需 import）
- 类型导出（`./types`）：`AdSearchItem`、`AdSearchItemComponent`、`AdSearchModel`（表单数据对象，字段值类型随控件各异，与 arco form model 一致为 `Record<string, any>`）、`AdSearchQueryParams`
- 渲染层参�?zm-search：`component.is` 动态渲染任意控件，组件本身不认识具体控件类型，新增控件无需改组件源码�?
- 数据层保�?`v-model`：子到父在字段变更处显式 emit（单向），父到子�?watch，无循环守卫�?
- **不带 crud**：查�?重置仅抛出事件并暴露方法，由页面自行刷新数据�?

## Props

| 参数�?| 描述 | 类型 | 默认�?|
|--------|------|------|--------|
| v-model | 查询表单的�?| AdSearchModel | {} |
| queryList | 查询项配�?| AdSearchItem[] | [] |
| colSpan | 查询项全局列宽�?4 栅格），可被单项 colSpan 覆盖 | number | 8 |
| hideLabel | 隐藏全部表单�?label（默认隐藏），可被单�?hideLabel 覆盖 | boolean | true |
| showExpandBtn | 是否显示展开/收起按钮（仅在表单超�?2 行时出现，折叠保�?2 行） | boolean | false |
| defaultExpand | 是否默认展开 | boolean | false |
| actionsLayout | 操作按钮布局，见「按钮布局」一�?| 'auto' \| 'inline' \| 'stack' \| 'block' | 'auto' |
| card | 卡片形态：独立白底卡片（带内边距）；页面顶栏传 `card`，弹窗/抽屉等场景不传保持透明 | boolean | false |

## AdSearchItem

| 参数�?| 描述 | 类型 | 默认�?|
|--------|------|------|--------|
| title | 标题（form-item label�?| string | - |
| key | 绑定字段；数组时桥接 `[开始key, 结束key]` 两个字段（用�?a-range-picker 等范围控件） | string \| string[] | - |
| hideLabel | 隐藏该项 label（输入框占满整格），优先级高于组件的 hideLabel；组件默认隐藏，�?false 可单独显示该�?label | boolean | - |
| colSpan | 该项列宽�?4 栅格），不传使用组件�?colSpan | number | - |
| hide | 隐藏该项：直接布尔值，或函数式写法 `(form, item) => boolean`，读取当前表单值做联动（如 `form.status?.includes('售后订单')`），联动字段变化自动重算；隐藏时自动清空该项字段（恢复初始值）且不参与查询参数 | boolean \| function | - |
| component | 控件配置，见下表 | AdSearchItemComponent | - |
| formItemProps | arco FormItem 组件�?props（校验规�?`rules` 也在这里传） | object | - |
| tooltip | 标题提示 | string | - |

## AdSearchItemComponent

| 参数�?| 描述 | 类型 |
|--------|------|------|
| is | 渲染的组件：全局组件名（`'a-input'` / `'a-select'` / `'ad-select'` / `'a-range-picker'` 等）或直接传组件对象 | string \| Component |
| props | 组件 props，原样透传（选项�?props �?`options` / `optionList` / `data` 也在这里传）；默认合�?`allowClear: true`，可覆盖；`a-range-picker` 会兼容映射到 `AdRangePicker` | object |
| on | 组件事件监听（请勿覆�?`update:modelValue`，值变更联动请�?`change` 等事件） | object |
| style | 组件样式；默�?`{ width: '100%' }`，可覆盖 | CSSProperties |
| slot | 自定义插槽名：设置后该项渲染同名插槽（作用域 `{ model, item }`），忽略 `is` | string |

说明�?

- 需要远程搜�?分页的下拉用 `is: 'ad-select'`，`props` �?ad-select �?props（`getApi`、`optionList` 等）�?
- 范围控件（`a-range-picker` 等数组值控件）�?`key` 写成 `[开始key, 结束key]`，组件自动桥接两个字段，查询参数直接就是后端形状�?
- `a-range-picker` 会兼容映射到 `AdRangePicker`，默认带左侧快捷项：今天 / 昨天 / 近 7 天 / 近 30 天 / 本月 / 上月；不会默认设置 `format`，原有页面传什么格式就按什么格式展示。

## 按钮布局（actionsLayout�?

按钮布局**默认 `auto` 自适应**（按 24 栅格装包计算表单可见行数：≥2 行按 `stack`，单行按 `inline`），也可显式指定。四种模式：

| 模式 | 效果 |
|------|------|
| `inline` | 按钮在右侧同一行并排，空间不足时折�?|
| `stack` | 按钮在右侧纵向堆叠，行距与表单行距一致，逐行对齐；每行按钮靠�?|
| `block` | 按钮组单独占一行右对齐，表单项占满整行宽度 |
| `auto`（默认） | 可见行数 �? 时按 `stack`，否则按 `inline` |

`stack` 模式下按钮的固定编排（查询与展开/收起同组）：

```
[表单项]  [表单项]  [表单项]     [查询] [展开]
[表单项]  [表单项]  [表单项]     [重置]
```

无展开/收起按钮时：查询第一行、重置第二行�?

## 折叠规则（showExpandBtn�?

- 折叠时保�?**2 �?*，超出的行收起�?
- 展开/收起按钮**仅在表单总行�?> 2 时出�?*；不超过 2 行时不展示按钮也不折叠�?
- `defaultExpand` 控制初始展开/收起状态；展开/收起切换会触�?`expand-change` 事件�?

## 隐藏 label（hideLabel�?

- **默认隐藏**：不传任何配置时，全部表单项 label 即处于隐藏状态�?
- 组件级：`hide-label` / `:hide-label="false"` 统一控制全部表单�?label 的显隐�?
- 单项级：`AdSearchItem.hideLabel` 只控制指定项，优先级高于组件级；默认隐藏时可�?`hideLabel: false` 单独显示某项 label�?
- 隐藏�?arco form-item �?`hide-label`，label 列不渲染�?*输入框占满整�?*，不会留白�?

## Slots

| 插槽�?| 描述 |
|--------|------|
| header | 顶部插槽（标题 / 提示文案等），单独一行，不使用时不渲染 |
| left | 操作按钮区左侧（常放「新增」「导出」等按钮），作用�?`{ model }` |
| actions | 完全自定义操作区（替换内置按钮），作用域 `{ model, search, reset, collapsed, toggleExpand }` |
| [component.slot] | 自定义控件插槽，作用�?`{ model, item }`，`v-model="model.字段"` 即可双向绑定 |

## Events

| 事件�?| 描述 | 参数 |
|--------|------|------|
| query | 点击查询（校验通过）时触发 | params: 格式化后的查询参数（剔除 undefined/null�?|
| reset-query | 点击重置时触发（表单已恢复初始值） | - |
| expand-change | 展开/收起状态变�?| expanded: boolean |

## 回车查询

在输入框（`a-input` 系列）内按回车等同点击「查询」（走同一 search 校验与 query 事件）；select、日期选择器、textarea 等控件的回车不参与查询（保留其自身交互）。中文输入法（IME）组词中按回车不触发。


## Methods（通过 ref 调用�?

| 方法�?| 描述 |
|--------|------|
| model | 当前表单对象（属性，非方法） |
| search(data?) | 校验并触�?query 事件，返回查询参数；data 会与表单值合�?|
| reset(data?) | 恢复初始值（可合�?data）并触发 reset-query 事件 |
| toggleExpand() | 切换展开/收起 |
| getField(field?) | 获取字段值，不传返回整个表单对象 |
| setField(field, value) | 设置字段值（同步 v-model�?|
| bindFields(model) | 批量合并表单值（同步 v-model�?|
| validate / validateField / resetFields / clearValidate | 透传 arco form 方法 |

## 用法示例

### 基础用法

```vue
<template>
  <AdSearch
    v-model="queryForm"
    :query-list="queryList"
    show-expand-btn
    @query="onSearch"
    @reset-query="onReset"
  />
</template>

<script setup lang="ts">
import type { AdSearchItem } from '@/components/common';

const queryForm = ref({ name: '', status: '' });

const queryList = computed((): AdSearchItem[] => [
  {
    title: '名称',
    key: 'name',
    component: { is: 'a-input', props: { placeholder: '请输入名�? } }
  },
  {
    title: '状�?,
    key: 'status',
    component: {
      is: 'ad-select',
      props: {
        placeholder: '请选择状�?,
        optionList: [
          { label: '启用', value: 1 },
          { label: '停用', value: 0 }
        ]
      }
    }
  },
  {
    title: '创建时间',
    key: ['startTime', 'endTime'],
    component: { is: 'a-range-picker', props: { showTime: true } }
  }
]);

const onSearch = () => {
  tableRef.value?.reloadTableData();
};

const onReset = () => {
  tableRef.value?.reloadTableData();
};
</script>
```

### 布局：混排列�?+ 显示指定�?label

```vue
<!-- 一�?12+6+6：日期范围占两格，其余各占一格；label 默认隐藏，名称项单独显示 label -->
<AdSearch
  v-model="queryForm"
  :query-list="queryList"
  :col-span="6"
/>

<script setup lang="ts">
const optionList = [
  { label: '启用', value: 1 },
  { label: '停用', value: 0 }
];

const queryList = computed((): AdSearchItem[] => [
  {
    title: '创建时间',
    key: ['startTime', 'endTime'],
    colSpan: 12,
    component: { is: 'a-range-picker' }
  },
  { title: '名称', key: 'name', hideLabel: false, component: { is: 'a-input' } },
  { title: '状�?, key: 'status', component: { is: 'ad-select', props: { optionList } } }
]);
</script>
```

### 操作区插�?

```vue
<AdSearch
  v-model="queryForm"
  :query-list="queryList"
  @query="onSearch"
>
  <!-- left 插槽：操作区前置按钮 -->
  <template #left>
    <a-button status="success" @click="onExport">导出</a-button>
  </template>
</AdSearch>

<!-- actions 插槽：完全自定义操作区（用插槽作用域里的 search / reset 方法�?-->
<AdSearch
  v-model="queryForm"
  :query-list="queryList"
>
  <template #actions="{ search, reset }">
    <a-button type="primary" @click="search()">搜索</a-button>
    <a-button @click="reset()">清空条件</a-button>
  </template>
</AdSearch>
```

### 自定义控件插�?+ ref 方法

```vue
<template>
  <AdSearch
    ref="searchRef"
    v-model="queryForm"
    :query-list="queryList"
    @query="onSearch"
  >
    <template #city="{ model }">
      <a-cascader
        v-model="model.city"
        :options="cityOptions"
        placeholder="请选择城市"
      />
    </template>
  </AdSearch>
</template>

<script setup lang="ts">
const searchRef = ref();

const queryList = computed((): AdSearchItem[] => [
  { title: '城市', key: 'city', component: { slot: 'city' } }
]);

// 外部读写表单�?
searchRef.value?.setField('city', '北京�?);
searchRef.value?.bindFields({ name: '测试', status: 1 });
</script>
```

## 注意事项

- `component.on` 请勿覆盖 `update:modelValue`（组件内部用于同步表单值），值变更联动请�?`change` 等事件�?
- `query` 事件的参数已剔除 `undefined`/`null`，可直接作为后端查询参数�?
- `reset()` 恢复的是**组件挂载�?v-model 的初始�?*，不是清空；需要重置为特定值请�?`reset(data)` �?`bindFields`�?
- 表单校验规则通过 `formItemProps: { rules: [...] }` 配置，校验不通过�?`search()` �?reject 且不触发 `query` 事件�?
- 完整演示�?`src/views/demo/components/adSearchDemo/index.vue`（路�?`/demo` �?AdSearch 查询筛选区）�?

## 为什么数据层�?any

`AdSearchModel` / `component.props` / `component.on` / `formItemProps` 刻意使用 `any`，原因是这些类型的形状都**由调用方在运行时决定**，组件编译期无从知晓�?

- 表单字段名和字段值类型来�?`queryList` 配置（string / number / 日期数组 ……），与 arco form �?model（`Record<string, any>`）一致；
- 渲染层不认识具体控件，各控件�?props / 事件签名没有公共类型，联合类型会随接入控件无限膨胀�?
- 做成泛型（如 `AdSearch<T>`）要求每个页面维护一份字段类型映射，成本高于收益�?

`any` 集中声明�?`types.ts`（`AdSearchModel` 别名及透传口，均带注释），组件实现内部不散�?`any`——能精确类型化的地方（validate 回调、内�?value 参数）已�?arco 真实类型�?`unknown`。页面侧如需类型安全，可在自己的代码里对 `AdSearchModel` 自行收窄�?
