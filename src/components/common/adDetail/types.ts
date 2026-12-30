import type { CSSProperties } from 'vue';
import type { AdTagOption } from '../adTag/types';

/**
 * 详情数据对象
 * @description 为什么用 any：详情字段由 items 配置在运行时动态生成，组件在编译期无法知道
 * 有哪些字段、每个字段的值是什么类型（string / number / 枚举 ……），静态类型表达不了；
 * 与 arco descriptions 的 data（DescData[]）保持一致。集中声明避免散落，页面侧如需类型安全可自行收窄。
 */
export type AdDetailData = Record<string, any>;

/**
 * link 跳转配置
 * @description query / params 的 value 写 data 字段名，运行时从详情数据取值；
 * 特殊值 `$value` 表示取当前 item.field 对应字段值。任一映射值为空则不可点击。
 */
export interface AdDetailLinkConfig {
  /** 路由 name，与 path 二选一 */
  name?: string;

  /** 站内 path 或 http(s) 外链，与 name 二选一 */
  path?: string;

  /** 路由 params：key 为参数名，value 为 data 字段名或 `$value` */
  params?: Record<string, string>;

  /** 路由 query：key 为查询参数名，value 为 data 字段名或 `$value` */
  query?: Record<string, string>;
}

/**
 * a-descriptions 常用配置子集（整组与单个分组共用）
 * @description 仅显式声明高频使用的 props，未覆盖的 props 请通过外层布局控制；
 * 为什么 column 用 Record<string, number>：arco 响应式配置类型 ResponsiveValue 仅为此引入依赖不划算，
 * 其结构就是 { xs, sm, md, lg, xl, xxl } 的数字映射
 */
export interface AdDetailDescriptionsProps {
  /** 每行放置的数据个数；支持响应式配置如 { xs: 1, md: 2 } */
  column?: number | Record<string, number>;

  /** 排列方式 */
  layout?: 'horizontal' | 'vertical' | 'inline-horizontal' | 'inline-vertical';

  /** 文字对齐位置，可分别设置 label 和 value */
  align?: 'left' | 'center' | 'right' | { label?: 'left' | 'center' | 'right'; value?: 'left' | 'center' | 'right' };

  /** 大小 */
  size?: 'mini' | 'small' | 'medium' | 'large';

  /** 是否显示边框 */
  bordered?: boolean;

  /** 数据标签的样式 */
  labelStyle?: CSSProperties;

  /** 数据内容的样式 */
  valueStyle?: CSSProperties;

  /** 描述表格的 layout-fixed，fixed 时宽度均分 */
  tableLayout?: 'auto' | 'fixed';
}

/**
 * type → config 映射：扩展新展示类型时只在此增加一项，勿再拆并列 interface。
 * @example tag → { optionList }
 * @example link → { link, linkText? }
 */
export interface AdDetailConfigMap {
  tag: {
    /** 与 AdTag 的 optionList 一致，通常直接传入 constants 中的 MAP_LIST */
    optionList: readonly AdTagOption[];
  };
  link: {
    /**
     * 声明式跳转配置
     * @example { name: 'customerList', query: { keyword: 'partnerUnitName' } }
     * @example { name: 'detail', params: { id: '$value' } }
     */
    link: AdDetailLinkConfig;
    /** 链接文案；缺省用字段值（经 formatter） */
    linkText?: string | ((value: any, data: AdDetailData) => string);
  };
}

/** 需要携带 config 的 type（映射表的 key） */
export type AdDetailConfiguredType = keyof AdDetailConfigMap;

/** 详情项内置展示类型：text 无 config；其余见 AdDetailConfigMap */
export type AdDetailItemType = 'text' | 'thousand' | AdDetailConfiguredType;

/** 按 type 取对应 config；无映射的 type（如 text）为 never */
export type AdDetailItemConfig<T extends AdDetailItemType = AdDetailItemType> =
  T extends AdDetailConfiguredType ? AdDetailConfigMap[T] : never;

/** 详情项公共字段（type / config 由下方映射组装） */
interface AdDetailItemBase {
  /** 数据字段名 */
  field: string;

  /** 标签文本 */
  label?: string;

  /** 占用的格子数（一行总格数为 column），默认 1 */
  span?: number;

  /** 是否隐藏：可传函数按数据动态判断（如某枚举值下隐藏对应字段） */
  hidden?: boolean | ((data: AdDetailData) => boolean);

  /** 字段默认值：data 中该字段为 undefined / null 时使用 */
  value?: any;

  /**
   * 格式化展示值
   * @description 为什么用 any：与 AdDetailData 同理，字段值类型由页面数据决定，渲染层不认识具体字段
   */
  formatter?: (value: any, data: AdDetailData) => any;

  /** 展示值后缀符号/单位：有有效展示值时拼接在 formatter 结果后，如「3」+「年」→「3年」 */
  symbol?: string;

  /** 自定义内容插槽名：设置后渲染同名插槽（作用域 { value, data, item }），优先级高于 type / formatter */
  slot?: string;
}

/** 带 config 的详情项：type 与 config 由 AdDetailConfigMap 一一对应 */
type AdDetailConfiguredItem = {
  [T in AdDetailConfiguredType]: AdDetailItemBase & {
    type: T;
    config: AdDetailConfigMap[T];
  };
}[AdDetailConfiguredType];

/**
 * 详情项：公共字段 + 公共 type；config 形状由 type 从 AdDetailConfigMap 映射而来
 * @example { field: 'status', type: 'tag', config: { optionList: STATUS_MAP_LIST } }
 * @example { field: 'name', type: 'link', config: { link: { name: 'customerList' } } }
 */
export type AdDetailItem =
  | (AdDetailItemBase & { type?: 'text'; config?: never })
  | (AdDetailItemBase & { type: 'thousand'; config?: never })
  | AdDetailConfiguredItem;

/** 收窄：type=tag 的详情项 */
export type AdDetailTagItem = Extract<AdDetailItem, { type: 'tag' }>;

/** 收窄：type=link 的详情项 */
export type AdDetailLinkItem = Extract<AdDetailItem, { type: 'link' }>;

/** 详情分组配置：字段归属由分组承载，一个数组即完整的详情结构 */
export interface AdDetailGroup {
  /** 分组标识：可选，仅用于 #title-{name} 命名插槽；缺省时标题插槽名回退为 #title */
  name?: string | number;

  /** 该分组的字段配置 */
  items: AdDetailItem[];

  /** 分组标题：纯文本，或按详情数据动态计算的函数 */
  title?: string | ((data: AdDetailData) => string);

  /** 该分组的 descriptions 配置，与整组配置合并（分组配置优先） */
  descriptions?: AdDetailDescriptionsProps;
}
