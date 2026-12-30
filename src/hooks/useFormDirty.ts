/**
 * 表单脏检查与「未保存二次确认」工具：
 * - useFormDirty：JSON 快照对比判断表单是否有未保存改动；
 * - confirmUnsavedLeave：统一的「当前数据未保存，确定离开吗？」确认弹框，弹窗/抽屉共用。
 */

/** 二次确认弹框文案配置项，缺省时使用统一的未保存提示 */
export interface UnsavedConfirmOptions {
  title?: string;
  content?: string;
  okText?: string;
  cancelText?: string;
}

/**
 * 弹出「未保存改动」二次确认框，确认后执行 onOk
 * @param onOk 用户确认离开后的回调（通常是关闭弹层）
 * @param options 文案覆盖项；不传时使用默认未保存提示
 */
export const confirmUnsavedLeave = (onOk: () => void, options?: UnsavedConfirmOptions): void => {
  Modal.confirm({
    title: options?.title ?? '提示',
    content: options?.content ?? '当前数据未保存，确定离开吗？',
    okText: options?.okText ?? '确定',
    cancelText: options?.cancelText ?? '取消',
    onOk
  });
};

/**
 * 表单脏检查：对表单数据做 JSON 快照，之后与实时序列化结果对比判断是否有改动
 * @param source 表单对象（reactive），或返回待对比数据的函数（只需对比部分字段时传函数）
 * @returns isDirty 是否有未保存改动；takeSnapshot 记录对比基准
 *
 * 注意：必须在表单初始化/回填完成后调用 takeSnapshot，此前 isDirty 恒为 false；
 * JSON 序列化对比依赖字段顺序稳定，与既有页面（影厅类型、影片编辑）行为保持一致。
 */
export const useFormDirty = <T extends object>(source: T | (() => T)) => {
  // 统一成 getter：传函数时按函数取数（支持挑选字段），传对象时直接序列化
  const getTarget = (): T => (typeof source === 'function' ? (source as () => T)() : source);

  /** 基准快照（JSON 字符串），takeSnapshot 后才有对比基准 */
  const snapshotJson = ref('');

  /** 记录当前数据为对比基准（表单初始化/回填完成后调用） */
  const takeSnapshot = () => {
    snapshotJson.value = JSON.stringify(getTarget());
  };

  /** 清空对比基准（表单彻底重置时调用，避免与上一次的快照串用） */
  const clearSnapshot = () => {
    snapshotJson.value = '';
  };

  /** 是否有未保存改动：无基准时不算脏，避免初始化完成前误拦关闭 */
  const isDirty = computed(() => {
    if (!snapshotJson.value) return false;
    return snapshotJson.value !== JSON.stringify(getTarget());
  });

  return { isDirty, takeSnapshot, clearSnapshot };
};
