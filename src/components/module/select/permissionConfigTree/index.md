# PermissionConfigTree 权限配置树

> AI 提示：角色/账号等场景需要「菜单 + 操作权限」级联勾选树时使用本组件；不要用 `a-tree` 在业务页重复实现。

## 何时使用

| 场景 | 是否使用 |
|------|---------|
| 角色配置菜单权限（父子级联、叶子行内操作权限） | ✅ |
| 弹窗/抽屉内勾选菜单与按钮权限 | ✅ |
| 纯展示菜单结构、无勾选 | ❌ 用只读树或列表 |
| 单层级平铺权限多选 | ❌ 用 `a-checkbox-group` |

## 组件描述

- 路径：`src/components/permissionConfigTree/index.vue`（类型 `types.ts`，工具函数 `index.ts`）
- 使用方式：按需局部引入 `@/components/module/select/permissionConfigTree/index.vue`
- 用途：自研递归树，支持父子菜单级联勾选、`menuType === button` 行内展示操作权限、iconfont 菜单图标、展开/收起子树。`treeData` 由外部传入，勾选态通过 ref 方法读写，不使用 v-model。

## 用法

```vue
<PermissionConfigTree
  ref="treeRef"
  :tree-data="menuTree"
  :default-expand-all="true"
  :cascade-mode="CascadeMode.none"
/>
```

```ts
import { CascadeMode } from '@/components/module';
import type { MenuItem, PermissionConfigTreeExpose } from '@/components/module';

const menuTree = ref<MenuItem[]>([]);
const treeRef = ref<PermissionConfigTreeExpose | null>(null);

// 拉取接口后：先赋 treeData，nextTick 再回写勾选
menuTree.value = apiTree;
await nextTick();
treeRef.value?.setCheckedMenuIds(roleMenuIds);

// 保存时读取
const menuIds = treeRef.value?.getCheckedMenuIds() ?? [];
```

## Props

| 参数名 | 描述 | 类型 | 默认值 |
|--------|------|------|--------|
| treeData | 菜单权限树数据（只读，组件内部深拷贝后维护勾选态） | MenuItem[] | `[]` |
| defaultExpandAll | 初始化时是否展开全部非叶子节点 | boolean | `true` |
| disabled | 只读模式：隐藏 checkbox，菜单仅展示图标与名称，已勾选操作权限以蓝色标签展示 | boolean | `false` |
| cascadeMode | 级联模式，见 `CascadeMode` 枚举 | `CascadeMode` | `CascadeMode.bidirectional` |

## 对外方法（ref）

| 方法 | 描述 |
|------|------|
| `setCheckedMenuIds(menuIds: string[])` | 回写勾选态；`bidirectional` 反算父子半选/全选，`parentToChild` / `none` 纯赋值；`treeData` 赋值后 `nextTick` 再调用 |
| `getCheckedMenuIds()` | 获取已勾选菜单 id；`bidirectional` 返回叶子，`parentToChild` / `none` 返回全部已勾选 |

## 类型（`types.ts`）

- `MenuItem`：菜单树节点，`menuType === button` 为按钮权限（行内横向展示）；`disabled` 仅禁用当前节点 checkbox（与组件 `disabled` 全局只读区分）
- `PermissionConfigTreeExpose`：ref 方法类型
- `CascadeMode`：级联模式枚举（`CascadeMode.bidirectional` / `CascadeMode.parentToChild` / `CascadeMode.none`）
- `LEAF_MENU_TYPE`：常量 `'button'`，见 `index.ts`

## 工具函数（`index.ts`）

| 函数 | 说明 |
|------|------|
| `getCascadeModeDesc(cascadeMode)` | 获取级联模式用户可见说明（弹窗提示等） |
| `collectCheckedMenuIds(tree)` | 收集全部 checked 节点 id |
| `collectCheckedLeafMenuIds(tree)` | 收集 button 叶子节点 id |
| `resolveCheckedMenuIds(tree, cascadeMode)` | 按级联模式收集已勾选 id（与 `getCheckedMenuIds` 一致） |
| `cloneMenuTree(tree)` | 深拷贝树（组件内部使用，业务按需复用） |
| `applyCheckedMenuIds(tree, ids, cascadeMode)` | 按 id 列表回写勾选态 |

## 交互说明

### cascadeMode

| 模式 | 行为 | 说明文案（`getCascadeModeDesc`） |
|------|------|--------------------------------|
| `bidirectional`（默认） | 父子级联：勾选父级联动子级与按钮权限；勾选子级/按钮反推父级半选或全选 | 父子菜单双向级联；操作权限独立行展示，随菜单勾选级联，子级勾选反推父级半选 |
| `parentToChild` | 父级联子、子不级联父：勾选父级向下级联；勾选子级或按钮不反推父级 | 勾选父菜单向下级联子级；操作权限独立行展示，随菜单勾选级联，子级不反推父级 |
| `none` | 父子不级联完全独立：仅切换当前节点勾选态 | 各菜单与操作权限独立勾选，父子互不级联；操作权限独立行展示，可单独勾选 |

- 勾选父菜单（`bidirectional` / `parentToChild`）：子菜单与操作权限一并级联
- 叶子操作权限部分勾选（仅 `bidirectional`）：所属菜单半选，并向上同步父级
- 点击展开箭头：仅展开/收起当前节点及其子孙，不影响兄弟节点
- 操作权限胶囊项：仅 hover 时高亮，选中不改变胶囊样式

## 误用清单

| 误用 | 正确做法 |
|------|---------|
| 用 `v-model` 双向绑定勾选 id | `treeData` 传结构，ref 调用 `setCheckedMenuIds` / `getCheckedMenuIds` |
| 直接修改 `treeData` 上的 `checked` 期望 UI 更新 | 调用 `setCheckedMenuIds` 或重新赋值 `treeData` 后再 `setCheckedMenuIds` |
| 用 `a-tree` 再包一层 | 直接使用本组件 |
