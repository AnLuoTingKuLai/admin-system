/**
 * 权限配置树组件类型：树节点数据结构、Props、Emits 与节点交互事件。
 */

/** 级联模式枚举值 */
export const CascadeMode = {
  /** 父子级联（父勾选联动子，子勾选反推父级半选/全选） */
  bidirectional: 'bidirectional',
  /** 父级联子，子不级联父（仅向下级联） */
  parentToChild: 'parentToChild',
  /** 父子不级联，完全独立 */
  none: 'none'
} as const;

/** 级联模式类型 */
// eslint-disable-next-line no-redeclare, @typescript-eslint/no-redeclare -- 值与类型同名，便于 CascadeMode.xxx 调用
export type CascadeMode = (typeof CascadeMode)[keyof typeof CascadeMode];

/** 菜单权限树节点 */
export interface MenuItem {
  /** 菜单 ID */
  id: string;
  /** 菜单名称 */
  name: string;
  /** 菜单 code，与路由 name 一致时可回退 meta.icon */
  code?: string;
  /** 菜单类型：button 为按钮权限（父节点下横向展示） */
  menuType?: string;
  /** iconfont 图标类名，如 icon-gongzuotaiweixuanzhong2 */
  icon?: string;
  /** 是否全选 */
  checked: boolean;
  /** 是否半选（子节点部分选中） */
  indeterminate: boolean;
  /** 是否禁止勾选本节点菜单（仅禁用当前 checkbox，不影响全局只读 disabled） */
  disabled?: boolean;
  /** 子菜单列表（含 menuType 为 button 的按钮权限节点） */
  children?: MenuItem[];
}

/** 组件 Props */
export interface PermissionConfigTreeProps {
  /** 菜单权限树数据（只读，由外部传入） */
  treeData: MenuItem[];
  /** 初始化时是否展开全部非叶子节点 */
  defaultExpandAll?: boolean;
  /** 只读模式：禁止勾选菜单与操作权限，展开/收起仍可用 */
  disabled?: boolean;
  /** 级联模式，默认 bidirectional；见 CascadeMode */
  cascadeMode?: CascadeMode;
}

/** 组件对外方法（ref 调用） */
export interface PermissionConfigTreeExpose {
  /** 按菜单 id 回写勾选态；bidirectional 反算父子态，parentToChild / none 纯赋值 */
  setCheckedMenuIds(menuIds: string[]): void;
  /** 获取已勾选菜单 id（bidirectional 返回叶子；parentToChild / none 返回全部已勾选） */
  getCheckedMenuIds(): string[];
}

/** 树节点组件 Props */
export interface PermissionConfigTreeNodeProps {
  /** 当前节点数据 */
  node: MenuItem;
  /** 层级深度，0 为根 */
  depth: number;
  /** 已展开的非叶子节点 id 集合 */
  expandedIds: Set<string>;
  /** 只读模式：禁止勾选 */
  disabled?: boolean;
}

/** 树节点向上冒泡事件 */
export interface PermissionConfigTreeNodeEmits {
  (e: 'toggle-expand', id: string): void;
  (e: 'menu-check', nodeId: string, checked: boolean): void;
  (e: 'op-check', buttonId: string): void;
}
