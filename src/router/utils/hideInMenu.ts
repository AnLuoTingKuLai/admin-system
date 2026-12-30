/**
 * hideInMenu 路由/菜单过滤：命中 meta.hideInMenu 的节点及其全部子孙一并剔除。
 */
import type { RouteRecordNormalized } from 'vue-router';
import type { PermitMenu } from '@/store/modules/app/types';

/**
 * 从路由表收集 hideInMenu 命中的 route name（含整棵子孙子树）
 */
export function collectHideInMenuCodes (
  routes: RouteRecordNormalized[]
): Set<string> {
  const hiddenCodes = new Set<string>();

  const collectSelfAndDescendants = (route: RouteRecordNormalized) => {
    if (route.name) {
      hiddenCodes.add(String(route.name));
    }
    if (!route.children?.length) return;
    route.children.forEach(collectSelfAndDescendants);
  };

  const walk = (list: RouteRecordNormalized[]) => {
    list.forEach((route) => {
      if (route.meta?.hideInMenu) {
        collectSelfAndDescendants(route);
        return;
      }
      if (route.children?.length) {
        walk(route.children);
      }
    });
  };
  walk(routes);
  return hiddenCodes;
}

/**
 * 按 hideInMenu 剔除路由节点（父节点命中时整棵子树不再注册）
 */
export function filterHiddenRoutes (
  routes: RouteRecordNormalized[]
): RouteRecordNormalized[] {
  return routes
    .filter((route) => !route.meta?.hideInMenu)
    .map((route) => ({
      ...route,
      children: route.children?.length ? filterHiddenRoutes(route.children) : []
    }));
}

/**
 * 按 hideInMenu 收集结果剔除后台菜单节点，并清理空 children
 */
export function filterHiddenMenuTree (
  list: PermitMenu[],
  hiddenCodes: Set<string>
): PermitMenu[] {
  return list
    .filter((item) => !hiddenCodes.has(item.code))
    .map((item) => {
      const newItem: PermitMenu = { ...item };
      if (newItem.children?.length) {
        newItem.children = filterHiddenMenuTree(newItem.children, hiddenCodes);
      }
      if (!newItem.children?.length) {
        delete newItem.children;
      }
      return newItem;
    });
}
