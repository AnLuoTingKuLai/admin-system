/**
 * AdSelect 组件类型定义
 */

type ComponentProps = Record<string, any>;

export interface AdSelectOption {
  label?: string;
  value?: string | number | boolean;
  disabled?: boolean;
  [key: string]: unknown;
}

export interface AdSelectProps extends ComponentProps {
  labelKey?: string;
  valueKey?: string;
  disabledKey?: string;
  modelValue?: string | number | boolean | Array<string | number | boolean>;
  clearable?: boolean;
  multiple?: boolean;
  checkAll?: boolean;
  isInitLoad?: boolean;
  getApi?: (params: Record<string, unknown>) => Promise<unknown> | unknown;
  remoteMethod?: (params: Record<string, unknown>) => Promise<unknown> | unknown;
  params?: Record<string, unknown>;
  pageNum?: number;
  pageSize?: number;
  initRemoteKey?: string;
  allowSearch?: boolean;
  filterOption?: boolean;
  optionList?: AdSelectOption[];
  initOption?: AdSelectOption;
}

type CompPropsMap = {
  input: ComponentProps;
  select: AdSelectProps;
  date: ComponentProps;
  dateRange: ComponentProps;
  cascader: ComponentProps;
  slot: Record<string, unknown>;
};

export interface QueryItemType<T extends keyof CompPropsMap = keyof CompPropsMap> {
  type: T;
  title: string;
  key: string | string[];
  colSpan?: number;
  tooltip?: string;
  compProps?: CompPropsMap[T];
  formItemProps?: ComponentProps;
  labelsSlotName?: string;
}

export const isInput = (item: QueryItemType): item is QueryItemType<'input'> => item.type === 'input';
export const isSelect = (item: QueryItemType): item is QueryItemType<'select'> => item.type === 'select';
export const isDate = (item: QueryItemType): item is QueryItemType<'date'> => item.type === 'date';
export const isDateRange = (item: QueryItemType): item is QueryItemType<'dateRange'> => item.type === 'dateRange';
export const isCascader = (item: QueryItemType): item is QueryItemType<'cascader'> => item.type === 'cascader';

export function defineQueryList<T extends readonly QueryItemType[]> (list: T): T {
  return list;
}

export function DefineQueryItem<T extends keyof CompPropsMap> (item: QueryItemType<T>): QueryItemType<T> {
  return item;
}
