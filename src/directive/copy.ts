import type { Directive } from 'vue';
import { copyText, type UseClipboardOptions } from '@/hooks/useClipboard';

export type CopyBindingValue =
  | string
  | number
  | (() => string | number)
  | ({
      text: string | number | (() => string | number);
    } & UseClipboardOptions);

interface CopyElement extends HTMLElement {
  __copyClickHandler__?: (event: MouseEvent) => void;
  __copyBindingValue__?: CopyBindingValue;
}

/**
 * 解析指令绑定的目标文本和选项
 */
function resolveCopyPayload (bindingValue: CopyBindingValue): {
  text: string;
  options: UseClipboardOptions;
} {
  if (typeof bindingValue === 'function') {
    const evaluated = bindingValue();
    return {
      text: evaluated != null ? String(evaluated) : '',
      options: {}
    };
  }

  if (typeof bindingValue === 'object' && bindingValue !== null) {
    const { text: rawText, ...restOptions } = bindingValue;
    let text = '';
    if (typeof rawText === 'function') {
      const res = rawText();
      text = res != null ? String(res) : '';
    } else if (rawText != null) {
      text = String(rawText);
    }
    return {
      text,
      options: restOptions
    };
  }

  return {
    text: bindingValue != null ? String(bindingValue) : '',
    options: {}
  };
}

/**
 * v-copy 全局一键复制指令
 *
 * @example
 * ```html
 * <!-- 1. 基础用法：绑定字符串或数字 -->
 * <span v-copy="orderNo">复制单号</span>
 *
 * <!-- 2. 对象传参：自定义提示文案 -->
 * <a-button v-copy="{ text: record.id, successText: '已复制ID' }">复制</a-button>
 *
 * <!-- 3. 动态函数求值：点击时动态计算最新值 -->
 * <icon-copy v-copy="() => getCurrentTicketInfo()" />
 * ```
 */
export const copyDirective: Directive<CopyElement, CopyBindingValue> = {
  mounted (el: CopyElement, binding: DirectiveBinding<CopyBindingValue>) {
    el.__copyBindingValue__ = binding.value;

    if (!el.style.cursor) {
      el.style.cursor = 'pointer';
    }

    const clickHandler = async (event: MouseEvent) => {
      // 阻止可能触发的冒泡行为
      if (binding.modifiers.stop) {
        event.stopPropagation();
      }
      if (binding.modifiers.prevent) {
        event.preventDefault();
      }

      if (!el.__copyBindingValue__) return;
      const { text, options } = resolveCopyPayload(el.__copyBindingValue__);
      await copyText(text, options);
    };

    el.__copyClickHandler__ = clickHandler;
    el.addEventListener('click', clickHandler);
  },

  updated (el: CopyElement, binding: DirectiveBinding<CopyBindingValue>) {
    el.__copyBindingValue__ = binding.value;
  },

  beforeUnmount (el: CopyElement) {
    if (el.__copyClickHandler__) {
      el.removeEventListener('click', el.__copyClickHandler__);
      delete el.__copyClickHandler__;
    }
    delete el.__copyBindingValue__;
  }
};

export default copyDirective;
