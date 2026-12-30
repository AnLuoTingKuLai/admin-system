# AdTableList 表格列表

> AI 提示：后台列表页需要「接口分页 + Arco Table + 本地列配置」时复用本组件，不要在各页面重复封装表格分页和列设置逻辑。

## 何时使用

| 场景                    | 是否使用            |
| --------------------- | --------------- |
| 业务列表页，需要接口分页查询        | ✅               |
| 需要统一表格空状态、分页展示、每页条数切换 | ✅               |
| 需要列显示/隐藏、列排序本地缓存      | ✅               |
| 无分页快照数据（接口返回纯数组），需要统一列配置/列设置 | ✅ `data` 直入 + `show-pagination: false` |
| 仅展示少量静态数据，不需要分页和接口请求  | ❌ 直接用 `a-table` |
| 页面存在强业务交互，需要完全自定义表格结构 | ❌ 写页面私有表格       |

## 组件描述

- 路径：`src/components/common/adTableList/index.vue`（类型定义在 `src/components/common/adTableList/types.ts`）
- 使用方式：已全局注册为 `AdTableList`，模板中直接使用，无需 import
- 用途：统一后台表格列表的数据请求、分页、空状态、列渲染和列设置能力。组件内部使用 Arco Design Vue 的 `a-table`，未被组件固定占用的 `a-table` 参数可继续通过 `$attrs` 透传。
- 子组件：
  - `components/adTableToolbar.vue`：顶部栏右侧工具入口（刷新、尺寸调整、列设置）
  - `components/adTableColumnItem.vue`：递归渲染操作列、分组列与普通叶子列；普通列新增 type=tag 单元格分支
  - `components/adTableColumnTitle.vue`：分组列 / 普通列表头（文案、titleTooltip、自定义表头）
  - `components/renderDom.ts`：函数式桥接组件，按 Arco 原生签名调用列配置中的 `render` 与函数式 `title`

## 用法

```vue
<AdTableList
  ref="adTableRef"
  :columns="columns"
  :api="getCinemaPage"
  :table-params="searchParams"
  :show-toolbar="true"
  column-setting-key="cinema-list"
>
  <template #barLeft>
    <a-button type="primary">新增</a-button>
  </template>

  <template #barRight>
    <a-button>导出</a-button>
  </template>

  <template #cinemaName="{ row }">
    <span>{{ row.cinemaName }}</span>
  </template>
</AdTableList>
```

## Props

| 参数名              | 描述                                                      | 类型                     | 默认值                    |
| ---------------- | ------------------------------------------------------- | ---------------------- | ---------------------- |
| columns          | 表格列配置，支持普通列、分组列、操作列、枚举 Tag 列、自定义插槽和 `render` 渲染 | `TableColumns[]`       | \[]                    |
| tableParams      | 查询参数，会与分页参数一起传给 `api`                                   | `Record<string, any>`  | {}                     |
| api              | 查询接口。组件请求时会传入 `{ ...tableParams, pageSize, page }`；与 `data` 二选一 | `(params: any) => any` | -                      |
| data             | 数据源直入：传入后组件不发请求，表格数据完全由该数组驱动，配 `show-pagination: false` 用于无分页快照表 | `Record<string, any>[]` | -                     |
| initApi          | 初始化时是否自动请求列表                                            | boolean                | true                   |
| pageSize         | 每页条数                                                    | number                 | 20                     |
| pageSizeOptions  | 每页条数选项                                                  | number\[]              | \[10, 20, 30, 50, 200] |
| showPageSize     | 是否展示每页条数切换；固定页长的列表传 `false`                          | boolean                | true                   |
| columnSettingKey | 列设置本地缓存 key；不传时按列 `dataIndex` 生成默认 key                  | string                 | ''                     |
| columnSettingPersist | 列设置是否写入 localStorage；`false` 时仅当前页会话生效，刷新恢复默认 | boolean                | true                   |
| showToolbar      | 是否显示右上角工具栏（刷新、尺寸调整、列设置）                          | boolean                | true                   |
| showPagination   | 是否显示分页                                                  | boolean                | true                   |

## Slots

| 插槽名             | 描述                                    | 参数                                  |
| --------------- | ------------------------------------- | ----------------------------------- |
| barLeft         | 顶部 bar 左侧内容                           | -                                   |
| barRight        | 顶部 bar 右侧业务内容；显示在 `AdTableToolbar` 后面 | -                                   |
| column.slotName | 普通列自定义内容插槽，插槽名来自列配置 `slotName`        | `{ row, column, rowIndex }`         |
| action.slotName | 操作列自定义操作插槽，插槽名来自操作项 `slotName`        | `{ row, column, rowIndex, action }` |

## Events

| 事件名           | 描述              | 参数                                     |
| ------------- | --------------- | -------------------------------------- |
| sorter-change | 排序变化事件，保留历史事件出口 | `dataIndex: string, direction: string` |

## 无分页快照表（data 直入）

接口返回纯数组、不需要分页时（抽屉/弹窗内的快照列表），用 `data` 直入代替 `api`，组件不发请求、不接管 loading：

```vue
<AdTableList
  :columns="columns"
  :data="contractList"
  :show-pagination="false"
  :show-toolbar="false"
/>
```

- loading 由父组件自行控制（如包 `a-spin`）；`reloadTableData` / `fetchTableData` 在此模式下为空操作
- 列配置、列设置缓存、空状态等能力与分页模式一致

## Expose

| 名称              | 描述                           |
| --------------- | ---------------------------- |
| reloadTableData | 重置到第 1 页并重新请求数据（data 直入模式下为空操作） |
| fetchTableData  | 按当前分页和 `tableParams` 重新请求数据（data 直入模式下为空操作）  |
| getVisibleColumnFields | 当前实际展示的列字段（dataIndex）数组，与表头渲染同口径（列设置显隐 + 业务 hidden），分组列拍平取叶子；供导出 fields 使用 |
| data            | 组件内部表格状态，包含分页、列表数据、loading 等 |
| tableRef        | 内部 `a-table` 实例引用            |

## 列配置

组件列配置基于 Arco `TableColumnData` 扩展，常用字段如下：

| 字段           | 描述                                     |   |                                                         |
| ------------ | -------------------------------------- | - | ------------------------------------------------------- |
| dataIndex    | 列字段名，也用于列设置缓存匹配                        |   |                                                         |
| columnIndex  | 列渲染 key 的补充字段                          |   |                                                         |
| title        | 列标题，支持函数式自定义表头（RenderFunction，无参）   |   |                                                         |
| children     | 分组表头子列                                 |   |                                                         |
| setHidAble   | 是否允许在列设置中隐藏，默认 `true`；`false` 时列设置中禁取消、常驻显示 |   |                                          |
| titleTooltip | 表头提示文案；配置后展示表头提示气泡，支持 `\n` 分隔多行（操作列除外） | `string` | - |
| titleTooltipType | 表头提示展示形式：`icon` 为标题旁问号图标，`dashed` 为标题文字下划虚线 | `'icon' \| 'dashed'` | `'icon'` |
| slotName     | 使用同名插槽渲染单元格                            |   |                                                         |
| render       | 自定义单元格渲染函数，Arco 原生签名 `({ record, column, rowIndex }) => VNodeChild` |   |                  |
| formatter    | 普通文本列格式化，签名同 render；仅返回文本，空结果统一展示 `-` |
| type         | `TableColumnType`（`'action' \| 'tag'`） | - | 公共列类型字段；`action` 用 `actions`，其余看 `TableColumnConfigMap` |
| actions      | `type: 'action'` 时的按钮配置，支持数组或函数        | - | 不走 config                                               |
| config       | `TableColumnConfigMap[type]`           | - | 由 type 映射的配置；当前仅 `tag` → `{ optionList }`               |

## 普通文本列与 formatter

普通 `dataIndex` 文本列会自动将 `undefined`、`null`、空字符串显示为 `-`，`0` 和 `false` 仍按原值展示。需要组合字段或格式化文本时，使用 `formatter`，参数与 `render` 一致：

```ts
const columns = [
  { title: '备注', dataIndex: 'remark' },
  {
    title: '税率',
    dataIndex: 'taxRate',
    formatter: ({ record }) => `${record.taxRate}%`
  },
  {
    title: '创建时间',
    dataIndex: 'createTime',
    formatter: ({ record }) => record.createTime
      ? dayjs(record.createTime).format('YYYY-MM-DD HH:mm:ss')
      : undefined
  }
];
```

`formatter` 先执行，再对返回结果做空值兜底；仅用于文本和数字。复杂 VNode、组件或交互内容继续使用 `render` / `slotName`，Tag 列和操作列不经过该逻辑。

## 枚举 Tag 列

`type: 'tag'` 时，组件按 `dataIndex` 取值，用 `config.optionList` 驱动内置 `AdTag` 渲染，页面无需再写 `render` / 插槽：

```ts
const columns = [
  {
    title: '合同类型',
    dataIndex: 'contractType',
    width: 130,
    type: 'tag',
    config: { optionList: CONTRACT_TYPE_MAP_LIST }
  },
  {
    title: '状态',
    dataIndex: 'contractStatus',
    width: 100,
    type: 'tag',
    config: { optionList: CONTRACT_STATUS_MAP_LIST }
  }
];
```

`optionList` 结构为 `{ key, name, color? }[]`，与 `AdTag` / 项目 constants 中的 `MAP_LIST` 一致。未匹配到枚举时展示 `-`。

## 操作列

```ts
const columns = [
  {
    title: '操作',
    type: 'action',
    width: 112,
    actions: ({ record }) => [
      {
        text: '详情',
        onClick: () => openDetail(record)
      },
      {
        text: '停用',
        status: 'danger',
        show: record.status === 1,
        onClick: () => disableCinema(record)
      }
    ]
  }
];
```

操作项默认渲染为 `a-link`，支持 `text`、`status`、`show`、`onClick`、`disabled`、`loading`、`href` 等属性；未被内部消费的属性会继续透传给 `a-link`。

`disabled: true` 时按钮置灰且不可点击；需要说明禁用原因时配 `tooltip`（悬停提示，置灰状态下也可正常触发）：

```ts
{
  text: '编辑',
  show: isEditDisabled(record),
  disabled: true,
  tooltip: '该产品已有草稿、审批中或审批失败的编辑版本，暂不可再次编辑'
}
```

**操作栏统一使用** **`a-link`**：配置式 `type: 'action'` 已内置渲染 `a-link`；自定义插槽写法同样用 `a-link`（`a-space :size="8"` 包裹），**禁止使用** **`a-button`**，已用 `a-button` 的改为 `a-link`（移除 `type="text"`、`size` 属性，保留 `status` / `disabled` 等）。

**操作列宽度计算公式**（列宽必须按公式取值，禁止随意手写）：

```
列宽 = 14 × 总字数 + 8 × 按钮数 + 8 × (按钮数 - 1) + 32
```

- **14**：单个文字宽度（px）
- **8**：每个按钮左右 padding（各 4px；两个按钮即 8×2，N 个按钮 8×N）
- **8 × (按钮数 - 1)**：按钮间 gap（a-space 间距 8px；单按钮为 0）
- **32**：操作列盒子左右 padding（各 16px）
- **总字数** = 各按钮文字数之和（每按钮字数 × 按钮数）

| 按钮组合     | 计算示例                   | 宽度       |
| -------- | ---------------------- | -------- |
| 1 × 2 字  | 14×2 + 8×1 + 8×0 + 32  | **68**   |
| 1 × 4 字  | 14×4 + 8×1 + 8×0 + 32  | **96**   |
| 2 × 4 字  | 14×8 + 8×2 + 8×1 + 32  | **168**  |
| 2 × 6 字  | 14×12 + 8×2 + 8×1 + 32 | **224**  |
| 3 × 6 字  | 14×18 + 8×3 + 8×2 + 32 | **324**  |
| 4 × 10 字 | 14×40 + 8×4 + 8×3 + 32 | **648**  |
| 5 × 12 字 | 14×60 + 8×5 + 8×4 + 32 | **944**  |
| 6 × 14 字 | 14×84 + 8×6 + 8×5 + 32 | **1296** |

> 动态按钮文字（停用/启用、下架/上架等）按实际最长文字数计算；按钮按状态/权限互斥时取同屏最大组合；按钮带图标时宽度可酌情加 20；使用 `split: '|'` 分隔符连接按钮时，分隔符自带宽度，**不再计入 gap 项**（如 companyRuleScheme）。

**时间列宽度**：时间相关列（创建时间、更新时间、操作时间、开始/结束时间等，`dataIndex` 为时间字段）统一使用 `width: 170`，禁止随意手写宽度；日期区间展示类列（如有效期/合同周期，展示起止日期字符串）除外，由需求方按内容自行确定。

## 列设置本地缓存

列设置（列显示/隐藏、列顺序）**默认缓存到 `localStorage`**：用户在列设置面板中每次调整即落盘，刷新页面、切换路由后配置不消失；只有点击面板中的「重置」（删除该 key 的缓存）或手动清 `localStorage` 才回到默认列。传 `:column-setting-persist="false"` 时不读写缓存，仅当前页会话生效，刷新恢复默认。

- 缓存 key：传 `column-setting-key` 时用 `ad-table-setting-{columnSettingKey}`；不传时按列 `dataIndex` 拼接生成默认 key（`ad-table-setting-{dataIndex 以 - 连接}`），缓存同样生效。列集合变化会导致默认 key 变化、旧缓存自然失效
- 合并规则：`props.columns` 初始化或被动变化（权限/字典异步返回、Tab 切换增删列）时，按缓存恢复顺序与显示状态，**新增列追加到末尾**（默认显示），已删列自动移除
- 缓存内容仅 `dataIndex` / `settingKey` / `show`：不缓存列宽、列定义本身；列宽由 Arco `column-resizable` 自行处理，列定义每次从 `props.columns` 重新克隆

### 特殊处理及原因

| 特殊处理 | 原因 |
| --- | --- |
| `setHidAble: false` 的列恢复缓存时强制 `show: true` | 防止旧缓存里存了 `show: false`，导致禁用列被永久藏住、且面板中复选框为禁选状态无法找回 |
| 分组表头（列含 `children`）的列设置面板只给勾选，不支持拖拽排序 | 拖拽排序作用于顶层列，会破坏 `children` 的分组结构；勾选隐藏/显示仍可用 |
| 表格尺寸（迷你/偏小/默认/偏大）用独立 key `ad-table-size` 且**全局共用**，不按单表区分 | 尺寸是用户全局视觉偏好而非单表配置；与列设置分开缓存，重置列设置不影响尺寸 |
| 列设置面板「重置」同时递增 `columnSettingEpoch` 重建 draggable | Popover/Teleport 内 Sortable 持有旧 vnode，重建避免重置后拖拽报 `emitsOptions` 空引用 |
| 操作列等无 `dataIndex` 的列用 `settingKey`（`dataIndex` → `columnIndex` → `__col_{index}`）作稳定键 | `vuedraggable` 的 item-key 必须唯一，无 dataIndex 列互相同名会把组件树打坏；缓存匹配优先 `settingKey`，兼容仅有 `dataIndex` 的旧缓存 |
| `props.columns` 变化时始终合并缓存而非回默认列 | 页面 `columns` 多为依赖权限/状态/字典的 `computed`，若不读缓存，刷新后任意一次重算都会把用户配置冲回默认 |

## 数据来源

组件内部调用传入的 `api` 获取表格数据，分页参数固定为：

- `page`：当前页码
- `pageSize`：每页条数

接口返回值支持两种格式：

- 数组：直接作为表格数据，`total` 使用数组长度
- 对象：读取 `data` 作为表格数据；分页元数据读取 `total`（筛选后的总条数）、`page`（当前页码）、`page_size`（每页条数）

## 分页与顶部栏

- 分页使用 Arco Table 自带分页器：`showPageSize` + `pageSizeOptions` 提供每页条数切换（页码与条数变化分别走 `@page-change` / `@page-size-change`）；左侧总数 `共 xx 条结果` 通过 `pagination-left` 插槽渲染（`showTotal` 不支持自定义文案）
- 顶部 bar 自带上下间距 `12px`
- 顶部 bar 为左、右两段插槽布局（`barLeft` / `barRight`）
- `AdTableToolbar` 固定放在右侧插槽前面

