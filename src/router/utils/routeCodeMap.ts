/**
 * 路由节点映射：按 name（code）扁平化静态路由，供权限菜单缺 icon 时回退 meta.icon。
 */
import type { RouteRecordNormalized } from 'vue-router';
import type { AppRouteRecordRaw } from '@/router/types';
import { appRoutes } from '@/router';

type RouteLike = RouteRecordNormalized | AppRouteRecordRaw;

export type RouteCodeMap = Map<string, RouteRecordNormalized>;

/**
 * 将静态路由按 name(code) 扁平化为 Map
 * @param routes 静态路由列表
 * @param map 复用的 Map 实例，递归时传入
 */
export const buildRouteCodeMap = (
  routes: RouteLike[],
  map: RouteCodeMap = new Map()
): RouteCodeMap => {
  routes.forEach((route) => {
    if (route.name) {
      map.set(String(route.name), route as RouteRecordNormalized);
    }
    const children = route.children as RouteLike[] | undefined;
    if (children?.length) {
      buildRouteCodeMap(children, map);
    }
  });
  return map;
};

/** 基于裁剪后的 appRoutes 构建，与侧栏可见菜单一致 */
export const routeCodeMap = buildRouteCodeMap(appRoutes);
