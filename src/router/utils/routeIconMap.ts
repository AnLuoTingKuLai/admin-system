/**
 * 路由图标映射：从静态路由表按 name（code）收集 meta.icon，并为菜单树补全缺失图标。
 */
import type { RouteRecordNormalized } from 'vue-router';
import type { AppRouteRecordRaw } from '@/router/types';
import { allAppRoutes } from '@/router';

type RouteLike = RouteRecordNormalized | AppRouteRecordRaw;

/** 带 code 的菜单树节点（仅需 icon 补全字段） */
export interface MenuTreeIconNode {
  code: string;
  icon?: string;
  children?: MenuTreeIconNode[];
}

/**
 * 从路由表递归收集 route.name -> meta.icon 映射（树 code 与路由 name 一致时可直接命中）
 * @param routes 静态路由列表，默认取未裁剪的 allAppRoutes（含 hideInMenu 路由）
 */
export const buildRouterIconMap = (
  routes: RouteLike[] = allAppRoutes
): Record<string, string> => {
  const map: Record<string, string> = {};
  const walk = (list: RouteLike[]) => {
    list.forEach((route) => {
      const code = route.name != null ? String(route.name) : '';
      const metaIcon = route.meta?.icon;
      if (code && metaIcon) {
        map[code] = String(metaIcon);
      }
      const children = route.children as RouteLike[] | undefined;
      if (children?.length) {
        walk(children);
      }
    });
  };
  walk(routes);
  return map;
};

/**
 * 树节点缺 icon 时，按 code 与路由 name 同名匹配补全（不覆盖已有 icon）
 * @param tree 菜单树
 * @param routeIconMap 路由 code -> icon 映射，默认由 allAppRoutes 构建
 */
export const fillMenuTreeIconsFromRouter = <T extends MenuTreeIconNode>(
  tree: T[],
  routeIconMap: Record<string, string> = buildRouterIconMap()
): T[] =>
    tree.map((node) => {
      const icon = node.icon || routeIconMap[node.code];
      let children = node.children;
      if (node.children?.length) {
        children = fillMenuTreeIconsFromRouter(node.children as T[], routeIconMap);
      }
      return { ...node, icon, children };
    });
