# DeptTreeSelect 部门树选择器

> AI 提示：需要选择部门（单选/多选树形下拉）时使用本组件；不要在各页面重复拉取 `getDeptTree` 与配置 `field-names`、搜索过滤。

## 何时使用

| 场景 | 是否使用 |
|------|---------|
| 用户/角色等表单或查询区选择部门 | ✅ |
| 部门编辑弹窗选择上级部门（含禁用子孙节点） | ❌ 用 `buildParentTreeOptions` 专用逻辑 |
| 部门管理左侧展示树 | ❌ 用 `a-tree` |

## 组件描述

- 路径：`src/components/deptTreeSelect/`（`types.ts`、`index.ts` 为组件私有逻辑）
- 使用方式：按需局部引入 `@/components/module/select/deptTreeSelect/index.vue`
- 内部：`getDeptTree`（`/v1/rbac/depts/tree`）拉树、失败由 `src/mock/modules/departmentApi.ts` 拦截；`allow-search` + `filterDeptTreeNode`；多实例共享缓存。

## 用法

```vue
<!-- 单选 -->
<DeptTreeSelect
  v-model="deptId"
  placeholder="请选择所属部门"
/>

<!-- 多选（Arco TreeSelect 属性透传） -->
<DeptTreeSelect
  v-model="deptIds"
  placeholder="请选择部门（可多选）"
  multiple
  tree-checkable
  tree-check-strictly
/>
```

```ts
import { ensureDeptTreeLoaded, findDeptById, findDeptByName } from '@/components/module/select/deptTreeSelect/index';

// 提交前将 deptId 转为 deptName
await ensureDeptTreeLoaded();
const deptName = findDeptById(deptId)?.name ?? '';
```

## v-model

| 绑定 | 描述 | 类型 |
|------|------|------|
| v-model | 已选部门 ID；`multiple` 时为 ID 数组 | `string \| string[]` |

## 透传属性

除 `data`、`field-names`、`filter-tree-node`、`allow-search`、`allow-clear` 外，其余属性透传至 `a-tree-select`（如 `placeholder`、`multiple`、`disabled`、`max-tag-count` 等）。

## 工具函数（`index.ts`）

| 函数 | 说明 |
|------|------|
| `ensureDeptTreeLoaded()` | 加载部门树（有缓存则跳过请求） |
| `getDeptTreeCache()` | 读取当前缓存树 |
| `findDeptById(id)` | 按 ID 查节点 |
| `findDeptByName(name)` | 按名称查节点（列表回填用） |
