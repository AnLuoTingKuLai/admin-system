# 组件总览

## 导入规则

**统一使用 barrel export，禁止直接引入子路径。**

```ts
// ✅ 正确：从 barrel 文件引入
import { AdHighlightText, AdSearch } from '@/components/common'
import { DeptTreeSelect, PermissionConfigTree } from '@/components/module'

// ❌ 错误：直接引入子路径
import AdHighlightText from '@/components/common/adHighlightText/index.vue'
```

**barrel 文件：**
- `src/components/common/index.ts` → 公共组件（ad 前缀）
- `src/components/module/index.ts` → 系统组件（部门树、权限树）

**全局注册组件（`src/components/index.ts`）：**
从 `./common` barrel 导入并自动注册为 `AdXxx` 全局组件（当前含：`AdTag`、`AdHighlightText`、`AdRangePicker`、`AdMainContent`、`AdDrawer`、`AdDetail`、`AdSearch`、`AdTitle`、`AdPageHeader`、`AdSelect`、`AdTableList`、`AdMenuBreadcrumb`）。未列入上表的 common 组件（如 `AdFileList`、`AdUpload`）请在使用处局部引入。

**类型导入：**
```ts
import type { AdSearchItem, TableColumns } from '@/components/common'
import type { MenuItem, DeptTreeSelectValue } from '@/components/module'
```

**函数导入：**
```ts
// 工具函数走组件具体路径，不从 module barrel 导出
import { ensureDeptTreeLoaded, findDeptById } from '@/components/module/select/deptTreeSelect/index'
```

## 组件归类

当前 `module` 仅保留系统权限相关组件：

| 子目录 | 定位 | 包含 |
|--------|------|------|
| `select/` | 系统选择器 | `deptTreeSelect`、`permissionConfigTree` |

> 统计范围：`src/components/`

## 全量组件

- `common`（公共组件）
  - `adDetail`（详情描述组件）
  - `adDrawer`（抽屉组件）
  - `adFileList`（链接文件展示）
  - `adHighlightText`（关键词高亮文本）
  - `adMainContent`（页面主内容容器）
  - `adMenuBreadcrumb`（菜单面包屑）
  - `adPageHeader`（页面标题栏）
  - `adRangePicker`（范围日期选择器）
  - `adSearch`（查询筛选区）
  - `adSelect`（下拉选择组件）
  - `adTableList`（分页表格组件）
  - `adTag`（枚举 Tag）
  - `adTitle`（标题组件）
  - `adUpload`（文件上传组件）
- `module`（系统组件）
  - `select`（选择器系列）
    - `deptTreeSelect`（部门树选择器）
    - `permissionConfigTree`（权限配置树）
