/**
 * DeptTreeSelect 组件类型：部门节点与 v-model 绑定值。
 */

/** 页面部门树节点 */
export interface DeptItem {
  /** 部门 ID */
  id: number;
  /** 部门名称 */
  name: string;
  /** 父部门 ID，根部门为空 */
  parentId?: number;
  /** 部门层级：无 parentId 为 0 */
  level: number;
  /** 子孙层级（含自身子树深度） */
  descendantDepth?: number;
  /** 子部门列表 */
  children?: DeptItem[];
  /** 关联用户数 */
  userCount: number;
  /** 关联角色数 */
  roleCount: number;
}

/** 部门列表行（不含 children） */
export interface DeptListItem {
  id: number;
  name: string;
  parentId?: number;
  level: number;
  userCount: number;
  roleCount: number;
}

/** 部门编辑详情 */
export interface DeptDetailItem {
  id: number;
  deptName: string;
  parentId: number;
}

/** 部门编辑表单字段 */
export interface DeptEditForm {
  /** 部门名称 */
  name: string;
  /** 上级部门 ID */
  parentId: number;
}

/** 部门编辑弹窗提交载荷 */
export interface DeptEditSavePayload {
  /** 编辑时携带部门 ID */
  id?: number;
  /** 部门名称 */
  name: string;
  /** 上级部门 ID */
  parentId: number;
}

/** 树搜索过滤入参（兼容 field-names 映射前后的 key/title） */
export interface DeptTreeFilterNode {
  id?: number;
  name?: string;
  key?: string | number;
  title?: string;
}

/** 上级部门树选项节点 */
export interface DeptParentTreeNode {
  key: number;
  title: string;
  disabled?: boolean;
  children?: DeptParentTreeNode[];
}

/** 部门树选择绑定值：单选为部门 ID，多选为 ID 列表 */
export type DeptTreeSelectValue = number | number[];
