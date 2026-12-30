/** AdTab 单个页签配置。key / 文案字段之外的属性原样透传给 a-tab-pane。 */
export interface AdTabItem {
  /** 页签唯一标识，对应 a-tab-pane 的 key */
  key: string | number;
  /** 页签文案（默认字段；可用 labelKey 改读 name 等） */
  label?: string;
  /** 数量徽标；不传不展示，传 0 仍展示「0」；也可用组件 countMap 按 key 取值 */
  count?: number;
  /** 隐藏数量徽标（优先于 count / countMap，用于个别页签强制不展示数字） */
  hideCount?: boolean;
  /** 是否禁用 */
  disabled?: boolean;
  /** 是否可关闭（type 为 card / card-gutter 时生效） */
  closable?: boolean;
  /** 是否可删除（editable 模式下生效） */
  deletable?: boolean;
  /** 隐藏时是否销毁内容 */
  destroyOnHide?: boolean;
  /** 兼容系统 MAP_LIST 的 name，或其它自定义文案字段 */
  [field: string]: unknown;
}
