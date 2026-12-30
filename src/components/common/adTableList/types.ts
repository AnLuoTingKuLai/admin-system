/**
 * AdTableList 组件类型定义
 */
import type { VNodeChild } from 'vue';
import type { AdTagOption } from '../adTag/types';
import type { TableColumnData, PaginationProps, TableData } from '@arco-design/web-vue';

export interface TableActionParams<RowType = any> {
  record: RowType;
  rowIndex: number;
}

export interface TableAction<RowType = any> {
  text?: string;
  type?: string;
  show?: boolean | ((params: TableActionParams<RowType>) => boolean);
  onClick?: (params: TableActionParams<RowType>) => void;
  status?: 'normal' | 'success' | 'warning' | 'danger';
  disabled?: boolean;
  /** 悬停提示文案（置灰按钮也可正常触发，常用于说明禁用原因） */
  tooltip?: string;
  hoverable?: boolean;
  icon?: boolean;
  loading?: boolean;
  class?: unknown;
  style?: unknown;
  href?: string;
}

/**
 * type → config 映射：扩展新列类型时只在此增加一项，勿再拆并列 interface。
 * action 不走 config，单独用 actions 字段。
 * @example tag → { optionList }
 */
export interface TableColumnConfigMap {
  tag: {
    /** 与 AdTag 的 optionList 一致，通常直接传入 constants 中的 MAP_LIST */
    optionList: readonly AdTagOption[];
  };
}

/** 需要携带 config 的 type（映射表的 key） */
export type TableColumnConfiguredType = keyof TableColumnConfigMap;

/** 列内置 type：action 用 actions；其余见 TableColumnConfigMap */
export type TableColumnType = 'action' | TableColumnConfiguredType;

export interface TableCellFormatterParams {
  record: TableData;
  column: TableColumnData;
  rowIndex: number;
}
/** 列公共字段（type / config / actions 由下方映射组装） */
interface TableColumnBaseFields extends Omit<TableColumnData, 'render' | 'children'> {
  dataIndex?: string;
  columnIndex?: string | number;
  /**
   * 业务隐藏（与列设置的 show 相互独立）：为 true / 函数返回 true 时组件不渲染该列；
   * 不参与列设置缓存，不可被用户开启；用于按页签 / 权限等动态藏列；用户手动显隐仍走列设置的 show。
   * 函数形式在列配置变化时求值（列级判断，无行上下文）
   */
  hidden?: boolean | ((scope?: TableCellFormatterParams) => boolean);
  /** 是否允许在列设置中隐藏，默认 true；false 时列设置中禁取消、常驻显示 */
  setHidAble?: boolean;
  /**
   * 单元格自定义渲染，签名同 Arco 原生 `({ record, column, rowIndex }) => VNodeChild`；
   * record 放宽为 any，便于业务解构时标注具体行类型
   */
  render?: (data: { record: any; column: TableColumnData; rowIndex: number }) => VNodeChild;

  /** 普通文本列格式化；与 render 共用行上下文，仅返回文本结果，空结果统一展示 '-' */
  formatter?: (data: TableCellFormatterParams) => string | number | null | undefined;
  /** 表头提示文案：配置后展示表头提示气泡，支持 \n 分隔多行；展示形式由 titleTooltipType 控制 */
  titleTooltip?: string;
  /** 表头提示展示形式：icon（默认，标题旁问号图标）| dashed（标题文字下划虚线） */
  titleTooltipType?: 'icon' | 'dashed';
  /** 分组子列：递归仍走 TableColumns 联合（类型循环引用，TS 提升声明无影响） */
  // eslint-disable-next-line no-use-before-define
  children?: TableColumns[];
}

/** 带 config 的列：type 与 config 由 TableColumnConfigMap 一一对应 */
type TableConfiguredColumn = {
  [T in TableColumnConfiguredType]: TableColumnBaseFields & {
    type: T;
    config: TableColumnConfigMap[T];
  };
}[TableColumnConfiguredType];

/**
 * 表格列：公共字段 + 公共 type；config 形状由 type 从 TableColumnConfigMap 映射而来
 * @example { title: '状态', dataIndex: 'status', type: 'tag', config: { optionList: STATUS_MAP_LIST } }
 * @example { title: '操作', type: 'action', actions: [...] }
 */
export type TableColumns =
  | (TableColumnBaseFields & { type?: undefined; config?: never; actions?: never })
  | (TableColumnBaseFields & {
    type: 'action';
    actions?: TableAction[] | ((params: TableActionParams<any>) => TableAction[]);
    config?: never;
  })
  | TableConfiguredColumn;

/** 表格尺寸（与 Arco Table size 对齐） */
export type TableSize = 'mini' | 'small' | 'medium' | 'large';

export interface TablePagination extends PaginationProps {
  current: number;
  pageSize: number;
  total: number;
  pageCount: number;
}

/**
 * 列表接口分页返回（拦截器已剥离 code/message 信封）。
 * 列表行仍走 `data`；分页元数据与后端字段对齐。
 */
export interface TableListResult {
  /** 当前页列表 */
  data?: Record<string, unknown>[];
  /** 筛选后的总条数 */
  total: number;
  /** 当前页码 */
  page: number;
  /** 每页条数 */
  page_size: number;
}
