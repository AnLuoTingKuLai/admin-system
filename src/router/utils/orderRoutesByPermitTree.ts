/**
 * 将过滤后的静态路由子树，按 permissionTree（permitMenuList）同级顺序重排。
 * 后台模式信任接口数组顺序；本地模式 mock 菜单与 appRoutes 结构一致。
 */
import type { RouteRecordNormalized } from 'vue-router';
import type { PermitMenu } from '@/store/modules/app/types';

/**
 * 按权限树同级顺序排列路由；不在权限树中的节点（如 requiresAuth: false）保留在末尾。
 */
export const orderRoutesByPermitTree = (
  routes: RouteRecordNormalized[],
  permitMenus: PermitMenu[]
): RouteRecordNormalized[] => {
  const routeMap = new Map(routes.map((route) => [String(route.name), route]));
  const ordered: RouteRecordNormalized[] = [];

  permitMenus.forEach((permit) => {
    const route = routeMap.get(permit.code);
    if (!route) return;

    routeMap.delete(permit.code);
    const routeChildren = route.children as RouteRecordNormalized[] | undefined;
    const permitChildren = permit.children;

    const children = routeChildren?.length && permitChildren?.length
      ? orderRoutesByPermitTree(routeChildren, permitChildren)
      : routeChildren;

    ordered.push(children ? { ...route, children } : route);
  });

  routeMap.forEach((route) => ordered.push(route));
  return ordered;
};
