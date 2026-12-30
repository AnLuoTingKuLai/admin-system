---
description: "页面组件使用规则"
globs: src/**/*.vue, src/components/**/*, src/layout/**/*
alwaysApply: false
---


# 页面组件选用指南

本文档是 AI 编写页面时的**组件决策入口**：先按场景选组件，再查下方 API。ad 组件源码位于 `src/components/common`。

文档站：<http://192.168.0.88:8111/pc/base/guide/>

## 导入规则

**统一使用 barrel export，禁止直接引入子路径。**

```ts
// ✅ 正确：从 barrel 文件引入
import { AdHighlightText, AdSearch } from '@/components/common'
import { ApprovalProgress, ScopeSelectCinema } from '@/components/module'

// ❌ 错误：直接引入子路径
import AdHighlightText from '@/components/common/adHighlightText/index.vue'
import { CinemaScopeTypeEnum } from '@/components/module/select/scopeSelectCinema/index'
```

**barrel 文件：**
- `src/components/common/index.ts` → 公共组件（ad 前缀）
- `src/components/module/index.ts` → 业务组件（按类型归入 `cascade/`、`select/`、`info/`、`flow/` 子目录，见下方「组件归类」）

**类型/函数导入：**
```ts
import type { AdSearchItem, TableColumns } from '@/components/common'
import type { CinemaAssociationModel, CascadeSelectValue } from '@/components/module'
import { ensureDeptTreeLoaded, findDeptById } from '@/components/module'
```

## 组件归类

`module`（业务组件）按类型归入对应子目录，**新增业务组件必须放置到对应分类目录，不要散落在 `module` 根下**：

| 子目录 | 定位 | 包含组件 |
|--------|------|---------|
| `cascade/` | 级联选择器 | `cascadeSelect`、`cascadeSelectPanel`、`cascadeSelectRegion`、`cascadeSelectHallProvider`、`cascadeSelectHallType`、`cascadeSelectCinemaGroup`、`cascadeSelectInvestor` |
| `select/` | 各类选择器（范围选择、选择抽屉、树、拖拽、权限） | `cinemaAssociation`、`deptPickerDrawer`、`deptTreeSelect`、`dragSortGroup`、`permissionConfigTree`、`productConfig`、`scopeSelectCinema`、`scopeSelectFilm`、`scopeSelectInterface`、`selectModalCinema`、`selectModalCinemaGroup`、`selectModalContract`、`selectModalCustomer`、`selectModalChannel`、`selectModalEmployee`、`selectModalSupplier`、`selectModalAfterSaleUser`、`selectModalFilm`、`selectModalInterface`、`selectModalInterfaceGroup`、`selectModalInvestor`、`selectModalTicketSourceProduct`、`selectModalUser` |
| `info/` | 信息类展示 | `approvalInfo`、`approvalProgress` |
| `flow/` | 流程图设计器 | 组件内部结构不在此文档展开 |

**文档链接写法**：引用 `module` 组件时，路径必须是子目录路径（如 `../../src/components/module/select/selectModalCinema/index.md`），禁止写根级旧路径。

## 选用优先级（必须遵守）

1. **列表 / 查询 / 表格** → 查询区用项目内 `<AdSearch>`（`src/components/common/adSearch`），列表/下拉用项目内 `ad-table-list`、`ad-select`
   - **注意**：`ad-table-list` 表格组件插槽回传的行数据字段为 **`row`**，在模板中统一使用 `#slotName="{ row }"`，**严禁使用 `record`**（`record` 会导致访问属性抛出 `Cannot read properties of undefined` 错误）。
2. **项目已有公共组件** → `src/components`（部分组建已全局注册，模板直接用，无需 import）
3. **以上都不满足** → Arco Design Vue 原生组件组合
4. **禁止**：手写分页表格、手写查询表单布局、重复造已有公共组件

## 场景 → 组件速查

| 你在做什么 | 用什么 | 不要用什么 |
|-----------|--------|-----------|
| 配置后台业务页路由 layout | `layoutMain`（`LAYOUT_MAIN`） | 页面内手写侧边栏/顶栏 |
| 路由分组中间层（无实际页面）layout | `layoutEmpty`（`LAYOUT_EMPTY`，拍平后不渲染） | `layoutMain`（会额外渲染一套菜单/顶栏） |
| wujie 微前端子应用路由 layout | `layoutWujie`（`LAYOUT_WUJIE`） | `layoutMain` |
| 业务页主体内容容器 | `<MainContent>` 包裹根节点 | 手写 padding/白底 div |
| 页面标题 + 右侧操作按钮 | `<PageHeader title="...">` + `#header-right` | 页面内放 `MenuBreadcrumb` |
| 面包屑 | 不使用（`layoutMain` 顶栏已改为一级菜单，不再渲染面包屑） | 业务页自行添加 |
| 页面顶部查询区 / 筛选表单 | `<AdSearch>` | `a-form` 手写查询布局 |
| 数据列表 + 分页 | `ad-table-list` | `a-table` + 手写分页 |
| 下拉选项（静态 / 远程搜索 / 分页） | `ad-select` | 直接 `a-select`（除非极简单静态两项） |
| 详情页字段栅格展示 | `AdLayoutRow` | 手写 `a-row`/`a-col` 逐字段 |
| 详情字段描述列表（配置化 Descriptions，支持分组） | `<AdDetail>` | 手写 `v-for` + `a-descriptions` |
| 详情页/表单区域标题 | `<AdTitle>` | 手写 div + ::before 蓝色竖线 |
| 权限菜单树勾选（含叶子行内操作权限、级联半选） | `PermissionConfigTree` | `a-tree` 手写、`ad-menu-tree`（无行内操作权限场景） |
| 权限菜单树勾选（仅菜单节点、对接 ad 规范） | `ad-menu-tree` | 普通 `a-tree` |
| 多选影院（名称/编码/城市筛选） | `AddCinemaModal` | 各页面单独写影院弹窗 |
| 单选影院 | `ad-select` 或 `a-select` | `AddCinemaModal` |
| 选择影投（列表查询多选 / 编辑弹窗单选） | `CascadeSelectInvestor` | 页面内直接写 `ad-select` + 影投接口适配 |
| 省市区多选（带热门城市 Tab） | `CascadeSelectRegion` | `CascadeSelect` + 手写城市接口 |
| 表格/树表关键词高亮 | `AdHighlightText` | 页面内重复写高亮函数 |
| 通用多级级联多选（分组/分类/自定义树） | `CascadeSelect` | `a-tree-select`、手写级联面板 |
| 自定义下拉面板（自己封装触发器） | `CascadeSelectPanel` | 各页面手写多列面板 |
| 页面私有弹窗（详情/编辑/确认） | 页面 `components/` 下私有组件 | 塞进全局 `src/components` |
| 状态 Tab 页签（带数量徽标） | `<AdTab>` | 页面内 `v-for` 手写 `a-tab-pane` + 徽标 |
| Tag、Modal、TreeSelect 等 | Arco 原生组件 | 无对应 ad 封装时直接用 Arco |

## 标准页面骨架

### 列表页（layoutMain 下的典型 CRUD 页）

```vue
<template>
  <MainContent>
    <!-- 固定顶栏：标题、状态 Tab、查询区 -->
    <template #top>
      <PageHeader title="页面标题">
        <template #header-right>
          <a-button type="primary" @click="onAdd">新增</a-button>
        </template>
      </PageHeader>

      <!-- 可选：状态 Tab、额外筛选，放 PageHeader 与查询区之间 -->
      <AdSearch
        v-model="queryForm"
        :query-list="queryList"
        @query="onSearch"
        @reset-query="onReset"
      />
    </template>

    <!-- 可滚动表格区 -->
    <ad-table-list
      ref="tableRef"
      :columns="columns"
      :table-params="queryForm"
      :api="getListApi"
    />

    <!-- 弹窗/抽屉放 #extra，避免进入滚动区；页面私有弹窗组件放 components/ 目录 -->
    <template #extra>
      <!-- <EditModal v-model:visible="editModalVisible" /> -->
    </template>
  </MainContent>
</template>
```

### 详情页（只读展示）

```vue
<template>
  <MainContent>
    <PageHeader title="详情标题" />
    <AdLayoutRow :form-data="detailData" :col-list="colList" />
  </MainContent>
</template>
```

### 路由 layout 选择

| 页面类型 | 路由 `layout` | 页面内是否需要 `<MainContent>` |
|---------|--------------|-------------------------------|
| 后台管理页（有菜单） | `LAYOUT_MAIN` | ✅ 必须 |
| 路由分组中间层（自身无视图） | `LAYOUT_EMPTY` | 子页面拍平后渲染在 `LAYOUT_MAIN` 下，仍需 `<MainContent>` |
| 登录等无 layout 页 | 不配 layout，直接挂页面组件 | 按页面自身实现 |
| wujie 子应用页 | `LAYOUT_WUJIE` | 按子应用约定 |

> **注意**：`layoutMain/components/mainContent` 是布局层 router-view 容器；`src/components/mainContent` 是业务页白底内容区，两者不同，业务页仍需包 `<MainContent>`。

## 常见误用（禁止）

- 业务页内添加 `<MenuBreadcrumb />`（布局已不展示面包屑，层级导航由顶部一级菜单 + 侧栏承担）
- 用 `a-table` + 手写分页替代 `ad-table-list`
- 用 `a-form` + `a-row` 手写查询区替代 `<AdSearch>`
- 每个需要选影院的页面各写一套弹窗，而不复用 `AddCinemaModal`
- 角色配置菜单权限时用 `a-tree` 重复实现级联勾选与操作权限行，而不复用 `PermissionConfigTree`
- 在布局容器层（`layoutEmpty` 中间层、`layoutWujie`）包 `<MainContent>`（只在业务页内包）

---

## 一、项目公共组件（src/components）

`src/components/index.ts` 仅全局注册基础轻量组件：`AdTag`、`AdMainContent`、`AdPageHeader`、`AdHighlightText`、`AdSearch`、`AdTitle`、`AdTab`。业务逻辑组件、弹窗、选择器等公共组件按需局部引入。**何时使用见下表，详细 API 见各组件 `index.md`**：

| 组件 | 何时使用 | 何时不用 | 文档 |
|------|---------|---------|------|
| **AdTag** | 展示枚举字段 Tag，按 key 从 `{ key, name, color? }[]` 读取文案和颜色 | 非枚举固定提示 Tag（如“系统匹配”） | [index.md](../../src/components/common/adTag/index.md) |
| **AdTab** | 配置化状态 Tab 页签（包装 a-tabs，属性/事件全透传，内置数量徽标） | 页签结构远超 文案+徽标 的复杂定制（用默认/`#title` 插槽或直接用 a-tabs） | [index.md](../../src/components/common/adTab/index.md) |
| **ApprovalProgress** | 审批详情/记录页展示审批流程节点 | 与审批无关的普通时间轴 | [index.md](../../src/components/module/info/approvalProgress/index.md) |
| **AssociationMode** | 通用模式单选切换 + 面板插槽；影院关联、其它需要手动/自动切换的场景 | 仅需要一个单选组，无需面板切换 | [index.md](../../src/components/associationMode/index.md) |
| **AutoCinemaAssoc** | 影院条件组自动关联面板（系统商/城市/影投/关键词组合 + 预览） | 非影院业务、不需要条件组预览 | [index.md](../../src/components/autoCinemaAssoc/index.md) |
| **CinemaAssociation** | 影院关联模式完整组件：手动/自动切换 + v-model 绑定对象（字段与服务端一致）+ 影院编码/条件组回显 | 只需要单一模式或完全自定义面板 | [index.md](../../src/components/module/select/cinemaAssociation/index.md) |
| **FileUpload** | 需要上传文件到 OSS 安全存储桶，或统一默认上传接口/行为 | 仅使用 Arco Upload 原生能力且无需默认接口 | [index.md](../../src/components/fileUpload/index.md) |
| **AdFileList** | 展示已上传的链接文件（图片墙/文件列表行），详情页回显或配合 FileUpload `useFileList` | 需要上传交互（用 FileUpload） | [index.md](../../src/components/common/adFileList/index.md) |
| **ManualCinemaAssoc** | 手动影院关联面板（快速添加编码、弹窗勾选、批量移除） | 非影院选择、仅需要简单编码输入 | [index.md](../../src/components/manualCinemaAssoc/index.md) |
| **AdHighlightText** | 表格/树表/详情字段按查询关键词高亮命中文本 | 富文本渲染、需要编辑态输入框高亮 | [index.md](../../src/components/common/adHighlightText/index.md) |
| **AdMainContent** | `layoutMain` 下所有业务页根节点；列表页用 `#top` + 默认插槽拆分固定顶栏与表格滚动 | 登录页等无 layout 页、弹窗/抽屉内部 | [index.md](../../src/components/common/adMainContent/index.md) |
| **AdSearch** | 页面顶部查询/筛选区（`queryList` 配置化，样式参考 zm-search，替代 `ad-new-advance-query`） | 弹窗/抽屉内的编辑表单（用 `a-form`） | [index.md](../../src/components/common/adSearch/index.md) |
| **AdRangePicker** | 基于 Arco `a-range-picker` 的项目二次封装，统一范围日期快捷项 | 单日期选择、无需快捷项的纯原生场景 | [index.md](../../src/components/common/adRangePicker/index.md) |
| **AdDetail** | 只读详情字段配置化展示（Arco Descriptions 风格，支持分组/格式化/插槽/动态隐藏） | 可编辑表单（用 `a-form`）、栅格布局详情（用 `AdLayoutRow`） | [index.md](../../src/components/common/adDetail/index.md) |
| **AdTitle** | 详情页、表单区域等场景中需要展示带蓝色竖线装饰的主标题 | 页面级标题（用 PageHeader）、弹窗标题 | [index.md](../../src/components/common/adTitle/index.md) |
| **AdMenuBreadcrumb** | 布局已不使用（顶栏改为一级菜单） | **业务页不要引用** | [index.md](../../src/components/common/adMenuBreadcrumb/index.md) |
| **SelectModalCinema** | 多选影院抽屉：按城市/编码筛选，确认后回传勾选编码 | 单选影院、非影院实体选择 | [index.md](../../src/components/module/select/selectModalCinema/index.md) |
| **SelectModalInterface** | 添加/查看接口抽屉：按接口名称筛选，确认后回传勾选接口列表；`readonly` 模式仅查看 | 非接口选择场景 | [index.md](../../src/components/module/select/selectModalInterface/index.md) |
| **SelectModalInterfaceGroup** | 添加/查看接口分组抽屉：按分组名称筛选，确认后回传勾选分组列表；`readonly` 模式仅查看 | 非接口分组选择场景 | [index.md](../../src/components/module/select/selectModalInterfaceGroup/index.md) |
| **SelectModalInvestor** | 添加/查看影投抽屉：按影投名称筛选，确认后回传勾选影投列表；`readonly` 模式仅查看 | 非影投选择场景 | [index.md](../../src/components/module/select/selectModalInvestor/index.md) |
| **SelectModalCustomer** | 客户选择抽屉：按客户档案字段检索并单选客户 | 非客户选择场景 | [index.md](../../src/components/module/select/selectModalCustomer/index.md) |
| **SelectModalEmployee** | 负责商务选择抽屉：按账号、姓名、手机号检索后选择 | 非商务选择场景 | [index.md](../../src/components/module/select/selectModalEmployee/index.md) |
| **SelectModalSupplier** | 供应商选择抽屉：按结算主体名称、签约公司、类型检索后选择 | 非供应商选择场景 | [index.md](../../src/components/module/select/selectModalSupplier/index.md) |
| **SelectModalAfterSaleUser** | 售后操作用户选择抽屉：按账号、姓名、手机号检索选择售后申请人 / 处理人 | 非售后操作用户选择场景 | [index.md](../../src/components/module/select/selectModalAfterSaleUser/index.md) |
| **SelectModalContract** | 客户关联合同选择抽屉：按 `customerMainId` 列出该客户名下合同，配 `SelectModalContractSelect` 触发器回显合同编号 | 不限客户检索全量合同 | [index.md](../../src/components/module/select/selectModalContract/index.md) |
| **DeptPickerDrawer** | 部门选择抽屉：表格树勾选部门（父子联动），确认回传部门快照；配 `DeptPickerDrawerSelect` 触发器 tag 回显 | 单选部门下拉（用 `DeptTreeSelect`）、选择人员 | [index.md](../../src/components/module/select/deptPickerDrawer/index.md) |
| **SelectModalTicketSourceProduct** | 票源产品选择抽屉：按产品名称检索审批通过且已上架的票源产品 | 非票源产品选择场景 | [index.md](../../src/components/module/select/selectModalTicketSourceProduct/index.md) |
| **SelectModalUser** | 人员选择抽屉：列表/组织架构两种模式选择人员 | 非人员选择场景 | [index.md](../../src/components/module/select/selectModalUser/index.md) |
| **SelectModalCinemaGroup** | 影院分组选择/查看弹窗：分组树勾选（一级联动二级），`readonly` 模式仅查看已选分组与组内影院 | 直接选影院（用 `SelectModalCinema`）、下拉式分组选择（用 `CascadeSelectCinemaGroup`） | [index.md](../../src/components/module/select/selectModalCinemaGroup/index.md) |
| **SelectModalFilm** | 添加/查看影片抽屉：按影片名称筛选，确认后回传勾选影片列表；`readonly` 模式仅查看 | 非影片选择场景 | [index.md](../../src/components/module/select/selectModalFilm/index.md) |
| **ScopeSelectCinema** | 影院范围设置：全部/指定影院/分组/影投单选切换 + 单值 `v-model:value`，内聚各选择弹窗 | 只需要单纯选影院、不涉及范围类型切换 | [index.md](../../src/components/module/select/scopeSelectCinema/index.md) |
| **ScopeSelectInterface** | 接口范围设置：全部/指定接口/接口组/指定接口除外，与 `ScopeSelectCinema` 同构 | 只需要单纯选接口、不涉及范围类型切换 | [index.md](../../src/components/module/select/scopeSelectInterface/index.md) |
| **ScopeSelectFilm** | 影片范围设置：全部/指定影片/指定影片除外，与 `ScopeSelectCinema` 同构 | 只需要单纯选影片、不涉及范围类型切换 | [index.md](../../src/components/module/select/scopeSelectFilm/index.md) |
| **CascadeSelectInvestor** | 选择影投：列表查询默认多选 ID 数组；编辑弹窗可传 `multiple=false` 绑定 `investors` 结构 | 固定 2～3 项静态影投选项，或非影投实体选择 | [index.md](../../src/components/module/cascade/cascadeSelectInvestor/index.md) |
| **PermissionConfigTree** | 角色/账号配置菜单与操作权限（父子级联、`type===3` 叶子行内操作、iconfont 图标） | 仅菜单节点、无需行内按钮权限（用 `ad-menu-tree`） | [index.md](../../src/components/module/select/permissionConfigTree/index.md) |
| **ApprovalProgress** | 审批详情/记录页展示审批流程节点 | 与审批无关的普通时间轴 | [index.md](../../src/components/module/info/approvalProgress/index.md) |
| **OrderDetailDrawer** | 订单中心 / 客服售后查看影票订单详情（传入 `detailApi` 与 `orderNo`/`orderId`，按 `visibleTabs` 渲染页签） | 仅需展示少量订单字段的简单弹窗（用 `AdDetail`） | [index.md](../../src/components/module/info/orderDetailDrawer/index.md) |

其他未全局注册组件：

| 组件 | 何时使用 | 何时不用 | 文档 |
|------|---------|---------|------|
| **CascadeSelect** | 通用多级级联多选：分组、分类、自定义树 | 省市区选择（用 `CascadeSelectRegion`）、仅需单层多选（用 `a-select`） | [index.md](../../src/components/module/cascade/cascadeSelect/index.md) |
| **CascadeSelectPanel** | 自定义触发器的多级级联多选下拉面板 | 需要自带输入框触发器的场景（用 `CascadeSelect`） | [index.md](../../src/components/module/cascade/cascadeSelectPanel/index.md) |
| **CascadeSelectRegion** | 省市区级联多选，带热门城市 Tab | 非省市区业务树（用 `CascadeSelect`） | [index.md](../../src/components/module/cascade/cascadeSelectRegion/index.md) |
| **CascadeSelectHallProvider** | 影厅供应商级联选择 | 非影厅供应商业务 | [index.md](../../src/components/module/cascade/cascadeSelectHallProvider/index.md) |
| **CascadeSelectCinemaGroup** | 影院分组级联选择 | 非影院分组业务 | [index.md](../../src/components/module/cascade/cascadeSelectCinemaGroup/index.md) |
| **CascadeSelectHallType** | 影厅类型级联选择 | 非影厅类型业务 | [index.md](../../src/components/module/cascade/cascadeSelectHallType/index.md) |

---

## 二、布局组件（src/layout）

| 组件 | 何时使用 | 何时不用 | 文档 |
|------|---------|---------|------|
| **layoutMain** | 后台带菜单的业务页路由 | 登录、无框架页 | [index.md](../../src/layout/layoutMain/index.md) |
| **layoutEmpty** | 业务路由分组中间层占位（当前所有引用均带 `children`，拍平后不渲染） | 实际页面视图；登录等无 layout 页直接挂页面组件 | [index.md](../../src/layout/layoutEmpty/index.md) |
| **layoutWujie** | wujie 微前端子应用 | 本项目原生后台页 | [index.md](../../src/layout/layoutWujie/index.md) |

---

## 三、本地 ad 组件库

源码位置：`src/components/common`。已在项目中全局安装注册，模板中直接使用 `ad-` 前缀标签。

| 组件 | 何时使用 | 何时不用 |
|------|---------|---------|
| **ad-table-list** | 需要分页的数据列表；无分页快照数据但要统一列配置/列设置（`data` 直入 + `show-pagination: false`） | 纯展示一次性小表格（`a-table`）、跨行合并等强定制表格 |
| **ad-select** | 下拉需远程搜索、分页加载、统一回显 | 固定 2～3 项静态选项（可用 `a-select`） |
| **AdLayoutRow** | 详情页字段只读展示 | 可编辑表单（用 `a-form`） |
| **ad-menu-tree** | 角色/权限配置页勾选菜单（仅菜单节点、ad 规范数据） | 需叶子行内操作权限级联时用 `PermissionConfigTree`；城市树、分组树用 `a-tree-select` |


### ad-table-list 表格列表（AdTableList）

文档：<http://192.168.0.88:8111/pc/components/table/>

**何时使用**：页面主体数据列表，内置分页与 api 请求；也支持 `data` 直入 + `show-pagination: false` 承载无分页快照列表（组件不发请求，loading 由父级控制）。**何时不用**：纯展示的一次性小表格可酌情用 `a-table`。

对 arco.design 的 table 二次封装，内置分页与数据请求。

table Props：

| 参数名 | 描述 | 类型 | 默认值 |
|--------|------|------|--------|
| columns | 表格列配置 | Columns[] | [] |
| tableParams | 查询参数 | Record<string, any> | {} |
| api | 查询接口，返回 `{ data, total, page, page_size }` 或数组 | (params: any) => { data: any[]; total: number; page: number; page_size: number } \| any[] | - |
| initApi | 初始化时是否发送列表请求 | boolean | true |
| pageSizeOptions | 自定义分页条数选项 | number[] | [10, 20, 30, 50, 200] |

columns Props（类型 `TableColumns` 从 `@/components/common` 导入）：

| 参数名 | 描述 | 类型 | 默认值 |
|--------|------|------|--------|
| title | 标题 | string | - |
| dataIndex | 字段名 | string | - |
| isHide | 是否隐藏该列 | boolean | false |
| slotName | 插槽名，声明后可在模板中通过 `#插槽名="{ row }"` 自定义单元格 | string | - |
| headerTsx | 已移除，自定义表头直接把 `title` 写成函数（RenderFunction） | - | - |
| render | 自定义单元格渲染，Arco 原生签名 | ({ record, column, rowIndex }) => VNodeChild | - |
| titleTooltip | 表头提示文案（悬浮显示气泡提示，支持 `\n` 换行） | string | - |
| titleTooltipType | 表头提示形式：`'icon'` 标题旁问号图标，`'dashed'` 标题下划虚线 | string | `'icon'` |
| type | 传 `'action'` 启用操作列渲染（见下方操作列写法） | 'action' | - |
| actions | 操作列按钮配置，数组或函数（函数返回 `{ record, rowIndex }` 相关按钮） | TableAction[] \| ({ record, rowIndex }) => TableAction[] | - |
| 其他属性 | 同 arco table-column（width、fixed、ellipsis 等） | any | - |

Methods（通过 ref 调用）：

| 方法名 | 描述 |
|--------|------|
| reloadTableData | 刷新列表并初始化分页 |
| fetchTableData | 手动请求列表数据（保留当前分页） |

用法示例：

```vue
<ad-table-list
  ref="tableRef"
  :columns="columns"
  :table-params="queryForm"
  :api="getListApi"
>
  <template #statusCell="{ row }">
    <AdTag
      :model-value="row.status"
      :option-list="SALES_STATUS_MAP_LIST"
    />
  </template>
</ad-table-list>
```

### 表格操作列

**首选：配置式操作列**（`type: 'action'` + `actions`，操作项渲染为 `a-link`）。适合「查看 / 编辑 / 停用 / 删除」等一行一链接的操作。

```ts
const columns: TableColumns[] = [
  // ...业务列
  {
    title: '操作',
    type: 'action',
    width: 156,
    actions: ({ record }: { record: ContractItem }) => [
      { text: '详情', onClick: () => onDetail(record) },
      { text: '编辑', onClick: () => onEdit(record) },
      {
        text: '停用',
        status: 'danger',
        // 按行状态条件显示（show 支持布尔或函数）
        show: record.status === 1,
        onClick: () => onDisable(record)
      }
    ]
  }
];
```

操作项 `TableAction` 常用属性：

| 属性 | 描述 |
|------|------|
| text | 链接文案 |
| status | `normal \| success \| warning \| danger`，危险操作用 `danger` |
| show | 控制是否显示：布尔 或 `({ record }) => boolean`（按行条件隐藏操作） |
| disabled / loading | 禁用 / 加载态 |
| onClick | 点击回调，参数 `{ record, rowIndex }` |
| href | 渲染为链接跳转 |

按行返回按钮：`actions` 传函数，参数 `{ record, rowIndex }`，返回该行按钮数组。空数组时该行操作列显示 `-`。

**复杂操作 / 非链接样式**：用插槽替代配置式。列定义 `{ title: '操作', slotName: 'operation' }`，模板中 `#operation="{ row }"` 自由渲染按钮、Switch 等，适合「多按钮组合、带图标、每行按钮数差异大」的场景。

```vue
<ad-table-list ...>
  <template #operation="{ row }">
    <a-space :size="8">
      <a-link @click="onEdit(row)">编辑</a-link>
      <a-popconfirm @ok="onDelete(row)">
        <a-link status="danger">删除</a-link>
      </a-popconfirm>
    </a-space>
  </template>
</ad-table-list>
```

**简单取舍**：操作少（2～3 个链接）用 `type: 'action'` 配置式，少写模板；操作多、要带图标/弹层/条件复杂时用插槽。两种都不要再手写整列 `render` 组装。

### 操作栏按钮与列宽规则（必须遵守）

**统一使用 `a-link`**：操作列按钮一律用文字链接（配置式 `type: 'action'` 内置渲染 `a-link`；插槽写法同样用 `a-link`），**禁止使用 `a-button`**。已用 `a-button` 的改为 `a-link`，保留原有 `status` / `disabled` / `onClick` 等属性（`type="text"`、`size` 属性移除）。

**操作列宽度计算公式**（列宽必须按公式取值，禁止随意手写）：

```
列宽 = 14 × 总字数 + 8 × 按钮数 + 32
```

- **14**：单个文字宽度（px）
- **8**：每个按钮左右 padding（各 4px；两个按钮即 8×2，N 个按钮 8×N）
- **32**：操作列盒子左右 padding（各 16px）
- **总字数** = 各按钮文字数之和（每按钮字数 × 按钮数）

| 按钮组合 | 计算示例 | 宽度 |
|---------|---------|------|
| 1 × 2 字 | 14×2 + 8×1 + 32 | **68** |
| 1 × 4 字 | 14×4 + 8×1 + 32 | **96** |
| 2 × 4 字 | 14×8 + 8×2 + 32 | **160** |
| 2 × 6 字 | 14×12 + 8×2 + 32 | **216** |
| 3 × 6 字 | 14×18 + 8×3 + 32 | **308** |
| 4 × 10 字 | 14×40 + 8×4 + 32 | **624** |
| 5 × 12 字 | 14×60 + 8×5 + 32 | **912** |
| 6 × 14 字 | 14×84 + 8×6 + 32 | **1256** |

> 动态按钮文字（停用/启用、下架/上架等）按实际最长文字数计算；按钮按状态/权限互斥时取同屏最大组合；按钮带图标时宽度可酌情加 20。

**时间列宽度**：时间相关列（创建时间、更新时间、操作时间、开始/结束时间等，`dataIndex` 为时间字段）统一使用 `width: 180`，禁止随意手写宽度；日期区间展示类列（如有效期/合同周期，展示起止日期字符串）除外，由需求方按内容自行确定。

### 查询/筛选区

> 页面顶部查询/筛选区已统一改用项目内 `<AdSearch>`（`src/components/common/adSearch`），完整 API 见 [src/components/common/adSearch/index.md](../../src/components/common/adSearch/index.md)。旧的 `ad-new-advance-query` 已不再使用。
>
> **类型引入**：使用 `AdSearchItem` 等类型时，统一从 `@/types` 引入：
> ```ts
> import type { AdSearchItem } from '@/types';
> ```

### ad-select 选择器（AdSelect）

文档：<http://192.168.0.88:8111/pc/components/select/>

**何时使用**：下拉需远程搜索、分页加载、跨页回显。**何时不用**：固定少量静态选项。

对 arco.design 的 select 二次封装，支持静态选项与远程分页搜索选项。

Props：

| 参数名 | 描述 | 类型 | 默认值 |
|--------|------|------|--------|
| v-model | 绑定值 | string \| number \| Array | '' \| [] |
| optionList | 自定义 option 列表（有 getApi 时以 getApi 为准） | object[] | - |
| initOption | 自定义初始化回显 option，会与 dataList 过滤 | object \| object[] | - |
| getApi | 自定义请求接口 | (params: object) => object[] | - |
| pageNum | 页码 | number | 0 |
| pageSize | 每页条数 | number | 50 |
| params | 自定义请求参数 | object | - |
| initRemoteKey | 初始化时回显的查询 key | string | - |
| remoteMethod | 远程搜索方法（远程模式必传） | (params: object) => any | - |
| multiple | 是否开启多选模式 | boolean | false |
| clearable | 是否可以清空选项 | boolean | true |
| labelKey | 自定义 labelKey | string | label |
| valueKey | 自定义 valueKey | string | value |
| disabledKey | 自定义 disabledKey | string | disabled |
| isInitLoad | 是否在组件加载时初始化接口数据 | boolean | false |

Events：

| 事件名 | 描述 | 参数 |
|--------|------|------|
| change | 值改变时触发（多选模式为点击确定时触发） | value: object \| object[] |
| visibleChange | 下拉框显隐状态改变时触发 | visible: boolean |

Methods：

| 方法名 | 描述 |
|--------|------|
| onReset | 重置远程请求选项 |

### AdDrawer 抽屉组件

文档：[src/components/common/adDrawer/index.md](../../src/components/common/adDrawer/index.md)

**何时使用**：需要弹出表单编辑、详情查看，或编辑中再打开一层「添加/选择」面板（替代弹框套弹框）。**何时不用**：简单弹窗提示。

基于 Arco Design Drawer 二次开发，支持叠加分层：默认为 Arco 原生单抽屉；开启 `stackable` 后，页面内同时打开多个 right 方向分层抽屉时，按打开顺序依次叠加推出（第 2 层起从上一层左缘滑出，层级不限）。

核心特性：
- 默认宽度 480px，底部默认显示（未提供 `#footer` 插槽时渲染 Arco 默认取消/确定按钮）
- 叠加分层（`stackable`，默认关闭）：参与分层的抽屉平级声明即可，打开顺序即层级顺序，层级不限；第 2 层起不带遮罩、从上一层左缘以 clip-path 展开；`module/select` 下选择器抽屉（影院/影投/接口/客户/人员等）已内置开启
- 级联关闭：关闭某一层时其左侧更晚打开的抽屉同步关闭；每层宽度钳制为不超过自身左侧剩余空间
- 未保存二次确认：`confirm-on-dirty` 传入脏状态（配合 `src/hooks/useFormDirty` 的 `isDirty`），有改动时关闭前自动弹统一确认框；自定义底部「取消」按钮调 `requestClose` 走同一拦截流程
- 常用 props 显式声明，其余 Arco Drawer props/事件（`on-before-ok` 等）经 `$attrs` 全量透传

### AdDetail 详情描述组件

文档：[src/components/common/adDetail/index.md](../../src/components/common/adDetail/index.md)

**何时使用**：详情抽屉/详情页内的只读字段配置化展示。**何时不用**：可编辑表单（用 `a-form`）、栅格布局详情（用 `AdLayoutRow`）。

基于 Arco Descriptions 的配置化只读展示（已全局注册）：`data` + `items` 配置驱动渲染，替代页面内手写 `v-for` 的 `a-descriptions`。参考 zm-detail 裁剪——不含弹窗、不含 CRUD/数据请求。

核心特性：
- `items` 声明字段/标签/占位格数；空值（`null` / `undefined` / `''`）自动兜底 `--`，`item.value` 可配默认值
- `item.formatter` 格式化文案；`item.slot` 渲染自定义内容插槽（AdTag 等）；`item.hidden` 支持函数动态隐藏
- `groups` + `item.group` 分组展示，每组带独立标题、可单独覆盖 column 等配置；未匹配分组的字段归入默认组
- 类型 `AdDetailItem` 等统一从 `@/types` 引入

### AdLayoutRow 布局展示

文档：<http://192.168.0.88:8111/pc/components/layoutRow/>

**何时使用**：详情页字段只读栅格展示。**何时不用**：可编辑表单页。

详情页字段栅格展示组件，根据列配置类型渲染不同内容，支持 text、link、tag、image、slot、template 类型。

Props：

| 参数名 | 描述 | 类型 | 默认值 |
|--------|------|------|--------|
| formData | 数据源 | Record<string, any> | {} |
| colList | 列配置列表 | colItem[] | [] |
| rowGutter | 行间距 | [number, number] | [12, 12] |
| colGutter | 列间距 | [number, number] | [12, 0] |

colItem Props：

| 参数名 | 描述 | 类型 | 默认值 |
|--------|------|------|--------|
| label | 标题 | string | - |
| key | 数据 key（数组时多字段拼接，配合 splitStr 分隔） | string \| string[] | - |
| type | 展示类型 text \| link \| tag \| image \| slot \| template | string | text |
| colSpan | 栅格占比（24 为一整行） | number | 8 |
| colRowLabelWidth | 标题宽度 | number | 240 |
| mapOption | 值映射对象 | { key: string \| number; name: string }[] | - |
| prefix | 内容前缀 | string | - |
| suffix | 内容后缀 | string | - |
| template | 模板，字符串或函数 `({ row, key, col }) => string` | string \| function | - |
| config | 类型附加配置（如 link 的 label/disabled、tag 的 color、text 的 style 等） | object | - |

### ad-menu-tree 菜单树（AdMenuTree）

文档：<http://192.168.0.88:8111/pc/components/menuTree/>

**何时使用**：角色/权限配置页勾选菜单权限。**何时不用**：城市树、分组树等业务数据树。

对树组件封装，用于菜单权限选择（默认需要有一个查看按钮权限，否则服务端接口不会返回该节点的菜单数据）。

Props：

| 参数名 | 描述 | 类型 | 默认值 |
|--------|------|------|--------|
| v-model | 选中的值 | Array<string \| number> | [] |
| menuTreeData | 菜单树数据 | array | [] |
| mode | 模式 | edit \| view | edit |
| fieldNames | 指定节点数据中的字段 | object | { key: 'id', title: 'name' } |

---

## 四、维护约定

- 新增 `src/components` 公共组件后，必须在组件目录下提供 `index.md`（**何时使用** + 描述 + API）与跨文件复用类型 `types.ts`（Props 类型放当前 `.vue` 内，见 `components.md`），并在 `src/components/index.ts` 中注册；同时在本文件「一、项目全局公共组件」表格中补充选用说明。
- 本地 ad 组件 API 变更后，同步更新本文档。
