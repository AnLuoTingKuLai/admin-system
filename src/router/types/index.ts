import type { RouteRecordRaw } from 'vue-router';

declare module 'vue-router' {
  interface RouteMeta {
    /** 页面标题，用于菜单与面包屑展示 */
    title?: string;
    /** 为 true 时无需登录和权限即可访问，且不参与后台菜单、页签状态更新 */
    public?: boolean;
    /** 为 false 时跳过权限校验，其余情况（true 或 undefined）均校验 */
    requiresAuth?: boolean;
    /** 为 true 时从侧栏菜单与动态路由中过滤自身及全部子级 */
    hideInMenu?: boolean;
    /**
     * 为 true 时该页面参与 keep-alive 页面缓存（组件 defineOptions name 与路由 name 对应即可，
     * 匹配不区分大小写；默认不缓存）
     */
    keepAlive?: boolean;
    /** 一级菜单排序，数值越小越靠前 */
    order?: number;
    icon?: string;
  }
}

export type Component<T = any> =
  | ReturnType<typeof defineComponent>
  | (() => Promise<typeof import('*.vue')>)
  | (() => Promise<T>);

export interface AppRouteRecordRaw extends Omit<RouteRecordRaw, 'component' | 'children'> {
  component?: Component | string;
  children?: AppRouteRecordRaw[];
  filterRouter?: boolean;
  order?: number
}
