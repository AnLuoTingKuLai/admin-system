/**
 * 权限配置树工具：叶子判定、勾选级联、半选反算与已选菜单 ID 收集。
 */
import type { MenuItem } from './types';
import { CascadeMode } from './types';

/** menuType === button 为按钮权限节点（父节点下横向展示） */
export const LEAF_MENU_TYPE = 'button';

/** 级联模式用户可见说明（与 types.CascadeMode 语义一致，用于弹窗提示等） */
const CASCADE_MODE_DESC_MAP: Record<CascadeMode, string> = {
  [CascadeMode.bidirectional]: '（勾选分配；操作权限独立行展示，随菜单勾选级联）',
  [CascadeMode.parentToChild]: '（勾选分配；操作权限独立行展示，菜单勾选级联，权限勾选不级联菜单）',
  [CascadeMode.none]: '（勾选分配；操作权限独立行展示，菜单与权限独立不级联）'
};

/**
 * 获取级联模式的用户可见说明
 * @param cascadeMode 级联模式，默认 bidirectional
 */
export const getCascadeModeDesc = (
  cascadeMode: CascadeMode = CascadeMode.bidirectional
): string => CASCADE_MODE_DESC_MAP[cascadeMode];

/** 是否为按钮权限节点 */
export const isLeafMenuNode = (node: MenuItem): boolean => node.menuType === LEAF_MENU_TYPE;

/** 分支子节点：排除 menuType 为 button 的按钮权限 */
export const getBranchChildren = (node: MenuItem): MenuItem[] =>
  node.children?.filter(child => !isLeafMenuNode(child)) ?? [];

/** 按钮权限子节点：menuType 为 button，横向展示 */
export const getButtonChildren = (node: MenuItem): MenuItem[] =>
  node.children?.filter(child => isLeafMenuNode(child)) ?? [];

/** 是否展示子树：存在非 button 分支子节点 */
export const hasBranchChildren = (node: MenuItem): boolean =>
  getBranchChildren(node).length > 0;

/** 是否含按钮权限子节点 */
export const hasButtonChildren = (node: MenuItem): boolean =>
  getButtonChildren(node).length > 0;

/** 是否可展开/收起：含子菜单分支或按钮权限区（四级菜单页常见仅含 button 子节点） */
export const hasExpandableContent = (node: MenuItem): boolean =>
  hasBranchChildren(node) || hasButtonChildren(node);

/**
 * 在菜单树中按 id 查找节点
 * @param items 菜单树
 * @param id 目标菜单 id
 */
export const findMenuItem = (items: MenuItem[], id: string): MenuItem | null => {
  for (const item of items) {
    if (item.id === id) return item;
    if (item.children) {
      const found = findMenuItem(item.children, id);
      if (found) return found;
    }
  }
  return null;
};

/** 向下级联设置本节点及全部子孙（含 button 子节点）勾选态；disabled 节点保持原状 */
const setSubtreeChecked = (item: MenuItem, checked: boolean) => {
  if (!item.disabled) {
    item.checked = checked;
    item.indeterminate = false;
  }
  item.children?.forEach(child => {
    if (isLeafMenuNode(child)) {
      if (child.disabled) return;
      child.checked = checked;
      child.indeterminate = false;
      return;
    }
    setSubtreeChecked(child, checked);
  });
};

/** 参与父级勾选反算的子节点：排除 disabled（禁用项不计入半选/全选判定） */
const getCheckableChildSources = (node: MenuItem): MenuItem[] =>
  [...getBranchChildren(node), ...getButtonChildren(node)].filter(child => !child.disabled);

/** 根据分支与按钮子节点反算当前节点勾选态 */
const syncNodeCheckFromChildren = (node: MenuItem) => {
  const childSources = getCheckableChildSources(node);
  if (!childSources.length) return;

  const allChecked = childSources.every(child => child.checked && !child.indeterminate);
  const someChecked = childSources.some(child => child.checked || child.indeterminate);
  node.checked = allChecked;
  node.indeterminate = !allChecked && someChecked;
};

/**
 * 深拷贝菜单树（组件内部维护勾选态，不直接修改 props.treeData）
 * @param items 菜单树
 */
export const cloneMenuTree = (items: MenuItem[]): MenuItem[] =>
  items.map(item => ({
    ...item,
    children: item.children?.length ? cloneMenuTree(item.children) : undefined
  }));

/**
 * 按已选菜单 id 回写勾选态
 * - bidirectional：赋值后反算父子半选/全选
 * - parentToChild / none：纯赋值，传入什么 id 就勾选什么
 * @param tree 菜单树
 * @param menuIds 已勾选菜单 id 列表
 * @param cascadeMode 级联模式，默认 bidirectional
 */
export const applyCheckedMenuIds = (
  tree: MenuItem[],
  menuIds: string[],
  cascadeMode: CascadeMode = CascadeMode.bidirectional
) => {
  const idSet = new Set(menuIds);
  const walk = (nodes: MenuItem[]) => {
    nodes.forEach(node => {
      node.checked = idSet.has(node.id);
      node.indeterminate = false;
      if (node.children?.length) walk(node.children);
    });
  };
  walk(tree);
  if (cascadeMode === CascadeMode.bidirectional) {
    recalcTreeCheckState(tree);
  }
};

/**
 * 后序遍历反算父子勾选态：分支看非 button 子节点，菜单看 button 子节点
 * @param items 菜单树
 */
export const recalcTreeCheckState = (items: MenuItem[]) => {
  const postOrder = (nodes: MenuItem[]) => {
    nodes.forEach(node => {
      if (isLeafMenuNode(node)) return;

      const branchChildren = getBranchChildren(node);
      if (branchChildren.length) postOrder(branchChildren);
      syncNodeCheckFromChildren(node);
    });
  };
  postOrder(items);
};

/**
 * 切换菜单节点勾选：根据级联模式决定行为
 * - bidirectional：向下级联并反算父级（默认）
 * - parentToChild：仅向下级联，不反算父级
 * - none：仅切换本节点，不级联子也不反算父
 * @param tree 菜单树
 * @param nodeId 目标节点 id
 * @param checked 目标勾选态
 * @param cascadeMode 级联模式，默认 bidirectional
 */
export const toggleMenuNodeChecked = (
  tree: MenuItem[],
  nodeId: string,
  checked: boolean,
  cascadeMode: CascadeMode = CascadeMode.bidirectional
) => {
  const node = findMenuItem(tree, nodeId);
  if (!node) return;
  if (node.disabled) return;

  if (cascadeMode === CascadeMode.none) {
    node.checked = checked;
    node.indeterminate = false;
    return;
  }

  setSubtreeChecked(node, checked);

  if (cascadeMode === CascadeMode.parentToChild) return;
  recalcTreeCheckState(tree);
};

/**
 * 切换按钮权限勾选：根据级联模式决定是否反推所属菜单勾选态
 * - bidirectional：反推所属菜单勾选态并向上同步（默认）
 * - parentToChild / none：仅切换本按钮，不反推父级
 * @param tree 菜单树
 * @param buttonId 按钮权限节点 id
 * @param cascadeMode 级联模式，默认 bidirectional
 */
export const toggleOperationChecked = (
  tree: MenuItem[],
  buttonId: string,
  cascadeMode: CascadeMode = CascadeMode.bidirectional
) => {
  const buttonNode = findMenuItem(tree, buttonId);
  if (!buttonNode) return;
  if (!isLeafMenuNode(buttonNode)) return;
  if (buttonNode.disabled) return;

  buttonNode.checked = !buttonNode.checked;
  buttonNode.indeterminate = false;

  if (cascadeMode !== CascadeMode.bidirectional) return;
  recalcTreeCheckState(tree);
};

/**
 * 按级联模式收集已勾选菜单 id
 * - bidirectional：仅 button 叶子节点
 * - parentToChild / none：全部 checked 节点
 * @param items 菜单树
 * @param cascadeMode 级联模式
 */
export const resolveCheckedMenuIds = (
  items: MenuItem[],
  cascadeMode: CascadeMode = CascadeMode.bidirectional
): string[] => {
  if (cascadeMode === CascadeMode.bidirectional) {
    return collectCheckedLeafMenuIds(items);
  }
  return collectCheckedMenuIds(items);
};

/**
 * 收集已勾选菜单 id（含父级、菜单与按钮权限）
 * @param items 菜单树
 */
export const collectCheckedMenuIds = (items: MenuItem[]): string[] => {
  const ids: string[] = [];
  const walk = (nodes: MenuItem[]) => {
    nodes.forEach(node => {
      if (node.checked) ids.push(node.id);
      if (node.children?.length) walk(node.children);
    });
  };
  walk(items);
  return ids;
};

/**
 * 收集已勾选的 LEAF_MENU_TYPE（button）节点 id，供保存角色菜单权限等场景
 * @param items 菜单树
 */
export const collectCheckedLeafMenuIds = (items: MenuItem[]): string[] => {
  const ids: string[] = [];
  const walk = (nodes: MenuItem[]) => {
    nodes.forEach(node => {
      if (isLeafMenuNode(node) && node.checked) ids.push(node.id);
      if (node.children?.length) walk(node.children);
    });
  };
  walk(items);
  return ids;
};

/**
 * 收集某节点及其子孙中所有可展开分支节点 id（用于收起子树）
 * @param items 菜单树
 * @param rootId 目标节点 id
 */
export const collectSubtreeExpandableIds = (items: MenuItem[], rootId: string): string[] => {
  const node = findMenuItem(items, rootId);
  if (!node) return [];

  const ids: string[] = [];
  const walk = (current: MenuItem) => {
    if (!hasExpandableContent(current)) return;
    ids.push(current.id);
    getBranchChildren(current).forEach(walk);
  };
  walk(node);
  return ids;
};

/**
 * 收集默认应展开的非叶子节点 id
 * @param items 菜单树
 */
export const collectExpandableIds = (items: MenuItem[]): string[] => {
  const ids: string[] = [];
  const walk = (nodes: MenuItem[]) => {
    nodes.forEach(node => {
      if (!hasExpandableContent(node)) return;
      ids.push(node.id);
      walk(getBranchChildren(node));
    });
  };
  walk(items);
  return ids;
};
