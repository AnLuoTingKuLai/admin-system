/**
 * AdPageHeader 页面标题栏组件类型定义
 */

/** 组件 Props */
export interface AdPageHeaderProps {
  /** 页面标题；传入时优先展示，未传时取当前路由 meta.title */
  title?: string;
  /** 是否展示标题区域，默认展示 */
  showTitle?: boolean;
}
