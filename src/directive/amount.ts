import type { Directive } from 'vue';
import { formatNumber, parseNumber } from '@/utils/format';

interface ElementWithAnimation extends HTMLElement {
  __amountRafId__?: number;
  __amountLastVal__?: number;
  __amountInitialized__?: boolean;
}

/**
 * 缓动函数 ease-out-cubic
 */
function easeOutCubic (t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * 解析指令入参
 */
function extractBindingValue (
  value: unknown
): { key: string; val: unknown; num: number | null } {
  let key = 'amount';
  let val: unknown = value;

  if (Array.isArray(value)) {
    if (value.length >= 2) {
      key = String(value[0]);
      val = value[1];
    } else if (value.length === 1) {
      val = value[0];
    }
  } else if (value && typeof value === 'object' && 'value' in value) {
    const obj = value as { key?: string; value: unknown };
    if (obj.key) key = obj.key;
    val = obj.value;
  }

  const num = parseNumber(val);
  return { key, val, num };
}

/**
 * 格式化输出目标文本
 */
function formatContent (key: string, val: unknown, isMetric: boolean): string {
  if (isMetric) {
    if (key === 'orderCount' || key === 'ticketCount') {
      return formatNumber(val, { type: 'count', mode: 'normal' });
    }
    if (key === 'successRate' || key === 'profitRate') {
      if (typeof val === 'string' && val.includes('%')) {
        return val;
      }
      return formatNumber(val, { type: 'percent', precision: 1 });
    }
    return formatNumber(val, {
      type: 'money',
      prefix: '¥',
      mode: 'compact',
      precision: 2,
      trimTrailingZeros: false,
      emptyText: '¥0.00'
    });
  }
  return formatNumber(val, { type: 'money' });
}

/**
 * 更新元素颜色样式
 */
function updateColorStyle (el: HTMLElement, num: number | null, enableColor: boolean) {
  if (!enableColor) return;

  el.classList.remove('v-amount--positive', 'v-amount--negative', 'v-amount--zero');
  if (num === null || num === 0) {
    el.classList.add('v-amount--zero');
  } else if (num > 0) {
    el.classList.add('v-amount--positive');
  } else {
    el.classList.add('v-amount--negative');
  }
}

/**
 * 更新并执行过渡动画
 */
function applyAmount (
  el: ElementWithAnimation,
  binding: DirectiveBinding
) {
  const isMetric = Boolean(binding.modifiers.metric);
  const enableColor = Boolean(binding.modifiers.color);
  const isInstant = Boolean(binding.modifiers.instant);

  const { key, val, num } = extractBindingValue(binding.value);

  // 1. 设置颜色
  updateColorStyle(el, num, enableColor);

  // 2. 取消未完成的动画帧
  if (el.__amountRafId__) {
    cancelAnimationFrame(el.__amountRafId__);
    el.__amountRafId__ = undefined;
  }

  const finalFormatted = formatContent(key, val, isMetric);

  // 如果不满足数字过渡条件（如无法解析为数字、首次渲染且无历史值、或者带有 .instant 修饰符）
  if (isInstant || num === null || typeof window === 'undefined' || !window.requestAnimationFrame) {
    el.textContent = finalFormatted;
    el.__amountLastVal__ = num ?? 0;
    el.__amountInitialized__ = true;
    return;
  }

  const startVal = el.__amountInitialized__ ? (el.__amountLastVal__ ?? 0) : 0;
  const targetVal = num;
  el.__amountLastVal__ = targetVal;
  el.__amountInitialized__ = true;

  // 如果数值无变化，直接设置最终文案
  if (Math.abs(startVal - targetVal) < 0.0001) {
    el.textContent = finalFormatted;
    return;
  }

  const duration = 350; // 动画时长 350ms
  const startTime = performance.now();

  function animate (currentTime: number) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const easedProgress = easeOutCubic(progress);

    if (progress < 1) {
      const currentVal = startVal + (targetVal - startVal) * easedProgress;
      el.textContent = formatContent(key, currentVal, isMetric);
      el.__amountRafId__ = requestAnimationFrame(animate);
    } else {
      el.textContent = finalFormatted;
      el.__amountRafId__ = undefined;
    }
  }

  el.__amountRafId__ = requestAnimationFrame(animate);
}

/**
 * v-amount 全局金额指令
 */
export const amountDirective: Directive<ElementWithAnimation> = {
  mounted (el, binding) {
    applyAmount(el, binding);
  },
  updated (el, binding) {
    if (binding.value !== binding.oldValue) {
      applyAmount(el, binding);
    }
  },
  beforeUnmount (el) {
    if (el.__amountRafId__) {
      cancelAnimationFrame(el.__amountRafId__);
      el.__amountRafId__ = undefined;
    }
  }
};

export default amountDirective;
