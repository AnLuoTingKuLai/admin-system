/**
 * DeptTreeSelect 逻辑：部门树加载、标准化、搜索过滤与节点查找。
 */
import type { DeptItem, DeptTreeFilterNode } from './types';

/** a-tree-select 字段映射 */
export const DEPT_TREE_FIELD_NAMES = {
  key: 'id',
  title: 'name',
  children: 'children'
} as const;

/**
 * 部门树最新快照缓存，用于 `findDeptById` / `findDeptByName` 查找。
 * `ensureDeptTreeLoaded` 每次调用都会重新请求并覆盖该缓存，保证打开弹窗时数据最新。
 */
const deptTreeCache = ref<DeptItem[]>([]);

/**
 * 部门树搜索过滤：按 ID、名称模糊匹配（不区分大小写）
 * @param searchKey 搜索关键字
 * @param nodeData 树节点数据
 */
export const filterDeptTreeNode = (searchKey: string, nodeData: DeptTreeFilterNode): boolean => {
  const keyword = searchKey.trim().toLowerCase();
  if (!keyword) return true;
  const idText = String(nodeData.id ?? nodeData.key ?? '').toLowerCase();
  const nameText = String(nodeData.name ?? nodeData.title ?? '').toLowerCase();
  return idText.includes(keyword) || nameText.includes(keyword);
};

/**
 * 在部门树中按 ID 递归查找节点
 * @param tree 部门树
 * @param id 目标部门 ID
 */
const findDeptByIdInTree = (tree: DeptItem[] | undefined, id: number): DeptItem | null => {
  if (!tree?.length || !id) return null;
  for (const dept of tree) {
    if (dept.id === id) return dept;
    if (dept.children?.length) {
      const found = findDeptByIdInTree(dept.children, id);
      if (found) return found;
    }
  }
  return null;
};

/**
 * 递归写入 level、descendantDepth（原地修改）
 * @param nodes 当前层节点
 * @param parentLevel 父节点 level，根层传入 -1
 */
const fillDeptTreeMeta = (nodes: DeptItem[], parentLevel: number): void => {
  nodes.forEach((node) => {
    node.level = node.parentId ? parentLevel + 1 : 0;
    if (node.children?.length) {
      fillDeptTreeMeta(node.children, node.level);
      node.descendantDepth = 1 + Math.max(...node.children.map((child) => child.descendantDepth ?? 1));
      return;
    }
    node.descendantDepth = 1;
  });
};

/**
 * 统一计算部门树 level 与 descendantDepth（返回新树）
 * @param tree 原始部门树
 */
export const normalizeDeptTree = (tree: DeptItem[]): DeptItem[] => {
  const cloned = JSON.parse(JSON.stringify(tree)) as DeptItem[];
  fillDeptTreeMeta(cloned, -1);
  return cloned;
};

/**
 * 加载最新部门树：当前无接口，缓存保持空树
 * @returns 标准化后的部门树
 */
export const ensureDeptTreeLoaded = async (): Promise<DeptItem[]> => {
  deptTreeCache.value = [];
  return deptTreeCache.value;
};

/**
 * 获取当前部门树缓存（需先调用 ensureDeptTreeLoaded）
 */
export const getDeptTreeCache = (): DeptItem[] => deptTreeCache.value;

/**
 * 按部门 ID 在缓存树中查找节点
 * @param id 部门 ID
 */
export const findDeptById = (id: number): DeptItem | null =>
  findDeptByIdInTree(deptTreeCache.value, id);

/**
 * 按部门名称在缓存树中查找节点（用于列表 deptName 回填 deptId）
 * @param name 部门名称
 */
export const findDeptByName = (name: string): DeptItem | null => {
  const walk = (tree: DeptItem[]): DeptItem | null => {
    for (const dept of tree) {
      if (dept.name === name) return dept;
      if (dept.children?.length) {
        const found = walk(dept.children);
        if (found) return found;
      }
    }
    return null;
  };
  return walk(deptTreeCache.value);
};
