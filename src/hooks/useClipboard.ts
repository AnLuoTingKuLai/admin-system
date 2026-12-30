/**
 * 复制配置选项
 */
export interface UseClipboardOptions {
  /**
   * 复制成功后 copied 状态保持高亮的时间（毫秒），默认 1500ms
   */
  copiedDuration?: number;
  /**
   * 是否在复制成功后自动弹出 Arco Message 提示，默认 true
   */
  showMessage?: boolean;
  /**
   * 自定义复制成功的提示文案，默认 '复制成功'
   */
  successText?: string;
  /**
   * 自定义复制失败的提示文案，默认 '复制失败，请手动选择复制'
   */
  errorText?: string;
  /**
   * 复制失败提示的消息级别，默认 warning；业务需要强错误提示时可设为 error
   */
  errorMessageType?: 'warning' | 'error';
}

/**
 * useClipboard 返回值接口
 */
export interface UseClipboardReturn {
  /** 最新一次成功复制的文本内容 */
  text: Readonly<Ref<string>>;
  /** 复制成功后的高亮状态，超过持续时间后自动恢复为 false */
  copied: Readonly<Ref<boolean>>;
  /** 当前运行环境是否支持剪贴板操作 */
  isSupported: boolean;
  /** 触发文本复制 */
  copy: (targetText: string, options?: UseClipboardOptions) => Promise<boolean>;
}

/**
 * 使用传统不可见 textarea 兜底执行复制命令。
 * 解决微前端 iframe、无界 (Wujie) 跨域或非 HTTPS (局域网 IP) 等缺少 Clipboard API 权限时的复制问题。
 */
export function fallbackCopyText (text: string): boolean {
  if (typeof document === 'undefined') return false;

  const textArea = document.createElement('textarea');
  textArea.value = text;
  // 避免屏幕滚动并隐藏元素
  textArea.style.position = 'fixed';
  textArea.style.top = '0';
  textArea.style.left = '0';
  textArea.style.width = '2em';
  textArea.style.height = '2em';
  textArea.style.padding = '0';
  textArea.style.border = 'none';
  textArea.style.outline = 'none';
  textArea.style.boxShadow = 'none';
  textArea.style.background = 'transparent';
  textArea.style.opacity = '0';
  textArea.setAttribute('readonly', '');

  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();

  let isSuccess = false;
  try {
    isSuccess = document.execCommand('copy');
  } catch (err) {
    console.error('[useClipboard] 降级复制执行失败:', err);
    isSuccess = false;
  } finally {
    document.body.removeChild(textArea);
  }
  return isSuccess;
}

/**
 * 纯函数复制文本工具：供普通 JS/TS 函数、事件回调或指令直接调用。
 *
 * @param text 待复制的字符串内容
 * @param options 配置项
 * @returns Promise<boolean> 是否复制成功
 */
export async function copyText (
  text: string,
  options: UseClipboardOptions = {}
): Promise<boolean> {
  const {
    showMessage = true,
    successText = '复制成功',
    errorText = '复制失败，请手动选择复制',
    errorMessageType = 'warning'
  } = options;

  if (!text) {
    if (showMessage) {
      Message.warning('复制内容为空');
    }
    return false;
  }

  let success = false;

  // 1. 优先尝试现代异步 Clipboard API（需在安全上下文 window.isSecureContext 且 API 可用）
  if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      success = true;
    } catch {
      // 现代 API 在受限环境（如未聚焦或 iframe 权限限制）报错时，平滑降级到传统 textarea 方案
      success = fallbackCopyText(text);
    }
  } else {
    // 2. 环境不支持现代 API（如 HTTP 开发环境）直接使用降级方案
    success = fallbackCopyText(text);
  }

  if (showMessage) {
    if (success) {
      Message.success(successText);
    } else if (errorMessageType === 'error') {
      Message.error(errorText);
    } else {
      Message.warning(errorText);
    }
  }

  return success;
}

/**
 * 响应式剪贴板组合式函数 (Vue 3 Composition API)
 *
 * @example
 * ```ts
 * const { text, copied, copy, isSupported } = useClipboard({ successText: '已复制单号' });
 * await copy('ORD123456');
 * ```
 */
export function useClipboard (defaultOptions: UseClipboardOptions = {}): UseClipboardReturn {
  const isSupported = typeof navigator !== 'undefined' && 'clipboard' in navigator;
  const text = ref<string>('');
  const copied = ref<boolean>(false);
  let timer: number | undefined;

  const copy = async (targetText: string, options?: UseClipboardOptions): Promise<boolean> => {
    const mergedOptions = { ...defaultOptions, ...options };
    const success = await copyText(targetText, mergedOptions);

    if (success) {
      text.value = targetText;
      copied.value = true;

      clearTimeout(timer);
      const duration = mergedOptions.copiedDuration ?? 1500;
      timer = window.setTimeout(() => {
        copied.value = false;
        timer = undefined;
      }, duration);
    }

    return success;
  };

  onUnmounted(() => {
    clearTimeout(timer);
    timer = undefined;
  });

  return {
    text: readonly(text),
    copied: readonly(copied),
    isSupported,
    copy
  };
}

export default useClipboard;
