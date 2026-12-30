/**
 * 路由布局与菜单展示配置。
 * 对外：LAYOUT_* 布局组件、DEFAULT_MENU_ICON 缺省菜单图标。
 */
// 空容器
export const LAYOUT_EMPTY = () => import('@/layout/layoutEmpty.vue');
// 登录后的容器
export const LAYOUT_MAIN = () => import('@/layout/layoutMain/index.vue');
// 无界容器
export const LAYOUT_WUJIE = () => import('@/layout/layoutWujie.vue');
/** 菜单未配置 icon 时使用的默认 iconfont 类名 */
export const DEFAULT_MENU_ICON = 'icon-caidan_shujuyouxianji';
