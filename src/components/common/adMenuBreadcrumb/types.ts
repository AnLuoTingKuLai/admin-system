/**
 * AdMenuBreadcrumb 菜单面包屑组件类型定义
 */

/** 面包屑单项 */
export interface AdBreadcrumbItem {
  /** 菜单编码（与路由 name 一致） */
  code: string;
  /** 菜单显示名称 */
  name: string;
}
