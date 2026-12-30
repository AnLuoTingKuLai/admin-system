import type { CSSProperties } from 'vue';

/**
 * 表单数据对象
 * @description 为什么用 any：查询项由 queryList 配置在运行时动态生成，组件在编译期无法知道
 * 有哪些字段、每个字段的值是什么类型（string / number / 日期数组 ……），静态类型表达不了；
 * 做成泛型则要求每个页面维护一份字段类型映射，成本高于收益。与 arco form 的 model
 * （Record<string, any>）保持一致。集中声明避免散落，页面侧如需类型安全可自行收窄。
 */
export type AdSearchModel = Record<string, any>;

/** 查询项控件配置（参考 zm-form 的 component 设计，渲染层不认识具体控件） */
export interface AdSearchItemComponent {
  /**
   * 渲染的组件
   * @description 全局组件名（'a-input' / 'a-select' / 'ad-select' / 'a-range-picker' 等）或直接传组件对象
   */
  is?: string | Component;

  /**
   * 组件 props，原样透传（选项类 props 如 options / optionList / data 也在这里传）
   * @description 为什么用 any：渲染层不认识具体控件，各控件 props 无公共类型
   * （a-input 的 maxLength、a-select 的 options、a-range-picker 的 showTime ……），
   * 联合类型会随接入控件无限膨胀，且要求渲染层认识控件，违背设计初衷
   */
  props?: Record<string, any>;

  /**
   * 组件事件监听（请勿覆盖 update:modelValue，值变更请用 change 等事件）
   * @description 为什么用 any：各控件事件签名各异（change(value)、change(value, ev)、
   * select(node) ……），参数与返回值无公共类型，只能透传
   */
  on?: Record<string, (...args: any[]) => any>;

  /** 组件样式 */
  style?: CSSProperties;

  /** 自定义插槽名：设置后该项渲染同名插槽（作用域 { model, item }），忽略 is */
  slot?: string;
}

/** 查询项配置 */
export interface AdSearchItem {
  /** 标题（form-item label） */
  title: string;

  /** 隐藏该项 label，优先级高于组件的 hideLabel（组件默认隐藏，可传 false 单独显示该项 label） */
  hideLabel?: boolean;

  /** 绑定字段 key；数组时桥接 [开始key, 结束key] 两个字段（用于 a-range-picker 等范围控件） */
  key: string | string[];

  /** 该项列宽（24 栅格），不传使用组件的 colSpan */
  colSpan?: number;

  /**
   * 隐藏该项：直接传布尔值，或函数式写法（拿到当前表单值，随联动字段变化自动重算）
   * @example hide: (form) => form.status?.includes('售后订单')
   */
  hide?: boolean | ((form: AdSearchModel, item: AdSearchItem) => boolean);

  /** 控件配置 */
  component: AdSearchItemComponent;

  /**
   * arco FormItem 组件的 props（校验规则 rules 也在这里传）
   * @description 为什么用 any：与 component.props 同理做透传；arco FormItem 的 $props
   * 类型含 VNode 等复杂泛型，直接用 Partial<FormItemInstance['$props']> 对调用方反而更不友好
   */
  formItemProps?: Record<string, any>;

  /** 标题提示 */
  tooltip?: string;
}

/** 查询事件回调参数：格式化后的查询参数（剔除 undefined/null） */
export type AdSearchQueryParams = AdSearchModel;
