/**
 * 统一类型入口：从各模块重新导出常用类型，避免各页面重复引入路径
 */

// ====== 查询组件类型 ======
export type { AdSearchItem, AdSearchItemComponent, AdSearchModel, AdSearchQueryParams } from '@/components/common';

// ====== 下拉选择组件类型 ======
export type { AdSelectOption, AdSelectProps, QueryItemType } from '@/components/common';
export { isInput, isSelect, isDate, isDateRange, isCascader, defineQueryList, DefineQueryItem } from '@/components/common';

// ====== 表格组件类型 ======
export type { TableActionParams, TableAction, TableColumns, TablePagination } from '@/components/common';

// ====== 详情组件类型 ======
export type { AdDetailData, AdDetailDescriptionsProps, AdDetailGroup, AdDetailItem } from '@/components/common';

// ====== Tab 页签组件类型 ======
export type { AdTabItem } from '@/components/common';

// ====== 分页结构 ======
/** 表格分页入参 */
export interface TablePageParams {
  /** 页码 */
  page: number;
  /** 每页条数 */
  pageSize: number;
}

/** 表格分页出参 */
export interface TablePageResult {
  /** 筛选后的总条数 */
  total: number;
  /** 当前页码 */
  page: number;
  /** 每页条数 */
  page_size: number;
}
