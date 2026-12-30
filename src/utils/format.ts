/**
 * 金额、数值与敏感字段展示格式化通用工具函数。
 */
import { round } from './math';

/**
 * 银行账户号码掩码：去空格后前 4 位 + **** + 后 4 位。
 * 空值返回 emptyText（默认中文破折号 —），供客户收款账户 / 合同 / 公司规则方案详情共用。
 * @param value 原文账号（可含空格）
 * @param emptyText 空值占位，默认 —
 */
export function maskAccountNo (value: unknown, emptyText = '—'): string {
  const account = String(value || '').replace(/\s+/g, '');
  if (!account) {
    return emptyText;
  }
  return `${account.slice(0, 4)}****${account.slice(-4)}`;
}

/**
 * 安全解析为数字
 */
export function parseNumber (val: unknown): number | null {
  if (val === undefined || val === null || val === '') return null;
  if (typeof val === 'number') return isNaN(val) ? null : val;
  const cleaned = String(val).replace(/[¥,元万亿wWyY%]/g, '').trim();
  if (!cleaned) return null;
  const num = Number(cleaned);
  return isNaN(num) ? null : num;
}

export type NumberDisplayMode = 'normal' | 'thousand' | 'compact';
export type NumberValueType = 'number' | 'money' | 'count' | 'percent';

export interface NumberFormatOptions {
  mode: NumberDisplayMode;
  // null 表示不限制小数位；数值精度仅允许调用方传入 0–6 的整数
  precision: number | null;
  trimTrailingZeros: boolean;
}

export interface FormatNumberOptions extends Partial<NumberFormatOptions> {
  /** 格式化语义预设类型：number | money | count | percent */
  type?: NumberValueType;
  /** 影院数、订单数等整型数量字段为 true 时：未过万按整数展示；触发 w/亿 档位换算后保留 precision 小数（precision 为 null 时按 2 位），如 1、1.2w */
  integerOnly?: boolean;
  /** 前缀符号（如货币符号 '¥'、'$'，负数时自动排在负号后：-¥12.00） */
  prefix?: string;
  /** 后缀单位（如 '元'、'%'、'家'、'笔'） */
  suffix?: string;
  /** 空值 / 非法值占位符：默认 '—' */
  emptyText?: string;
}

/** 向下兼容别名 */
export type NumberFormatOverrides = FormatNumberOptions;

export const DEFAULT_NUMBER_FORMAT_OPTIONS: NumberFormatOptions = {
  mode: 'compact',
  precision: null,
  trimTrailingZeros: true
};

/**
 * 统一数字格式化函数：支持正常、千分位、单位转化 (w/亿)，以及金额、数量、百分比预设与前缀后缀拼接。
 * @param value 原始数值或数字字符串
 * @param options 格式化选项；支持指定语义类型与单次覆盖默认展示策略
 * @returns 格式化后的展示文本
 */
export function formatNumber (
  value: unknown,
  options?: FormatNumberOptions
): string {
  const opts = options || {};
  const isMoney = opts.type === 'money';
  const isCount = opts.type === 'count';
  const isPercent = opts.type === 'percent';

  // 解析类型预设的默认值
  const defaultPrefix = isMoney ? (opts.prefix ?? '¥') : (opts.prefix ?? '');
  const defaultSuffix = isPercent ? (opts.suffix ?? '%') : (opts.suffix ?? '');
  let defaultEmptyText = '—';
  if (isMoney) {
    defaultEmptyText = `${defaultPrefix}0.00`;
  } else if (isPercent) {
    defaultEmptyText = '0.0%';
  } else if (isCount) {
    defaultEmptyText = '0';
  }
  const resolvedEmptyText = opts.emptyText ?? defaultEmptyText;

  const num = parseNumber(value);
  if (num === null || !Number.isFinite(num)) {
    return resolvedEmptyText;
  }

  // 解析模式、精度与尾零策略
  const resolvedMode = opts.mode ?? (isMoney ? 'thousand' : DEFAULT_NUMBER_FORMAT_OPTIONS.mode);
  let defaultPrecision = DEFAULT_NUMBER_FORMAT_OPTIONS.precision;
  if (isMoney) {
    defaultPrecision = 2;
  } else if (isPercent) {
    defaultPrecision = 1;
  }
  const resolvedPrecision = opts.precision !== undefined ? opts.precision : defaultPrecision;
  const defaultTrim = (isMoney || isPercent) ? false : DEFAULT_NUMBER_FORMAT_OPTIONS.trimTrailingZeros;
  const resolvedTrim = opts.trimTrailingZeros ?? defaultTrim;
  const isIntegerOnly = Boolean(opts.integerOnly || isCount);

  const abs = Math.abs(num);
  let divisor = 1;
  let unit = '';
  // 仅单位转化模式按原始绝对值选择档位，另外两种模式始终保留原始数量级
  if (resolvedMode === 'compact') {
    if (abs >= 100000000) {
      divisor = 100000000;
      unit = '亿';
    } else if (abs >= 10000) {
      divisor = 10000;
      unit = 'w';
    }
  }

  // 整型数量：原始数量级按整数展示；进入 w/亿 档位后按 precision 保留小数（null 回退 2 位），避免 1.00w 或 1w 丢失精度
  let effectivePrecision = resolvedPrecision;
  if (isIntegerOnly) {
    effectivePrecision = divisor === 1 ? 0 : (resolvedPrecision ?? 2);
  }

  // 单位除数均为 10 的整数次幂，使用十进制指数移位避免无限精度时产生除法尾差
  const [mantissa, exponent = '0'] = String(abs).split('e');
  const scaledAbs = divisor === 1
    ? abs
    : Number(`${mantissa}e${Number(exponent) - Math.log10(divisor)}`);
  const roundedAbs = effectivePrecision === null ? scaledAbs : round(scaledAbs, effectivePrecision);
  let fixed = effectivePrecision === null ? String(roundedAbs) : roundedAbs.toFixed(effectivePrecision);
  // 仅处理确实存在的小数部分，避免精度为 0 时误删整数末尾的 0
  if (resolvedTrim && fixed.includes('.')) {
    fixed = fixed.replace(/\.?0+$/, '');
  }

  if (resolvedMode === 'thousand') {
    const [integerPart = '0', decimalPart] = fixed.split('.');
    const groupedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    fixed = decimalPart ? `${groupedInteger}.${decimalPart}` : groupedInteger;
  }

  // 舍入为零时不保留负号，避免输出 -0
  const minusSign = num < 0 && roundedAbs !== 0 ? '-' : '';
  return `${minusSign}${defaultPrefix}${fixed}${unit}${defaultSuffix}`;
}

/**
 * 人民币金额转中文大写（如 1234.56 → 壹仟贰佰叁拾肆元伍角陆分）。
 * @param num 金额数值；非法值返回「零元整」
 */
export function toChineseAmount (num: number): string {
  if (!Number.isFinite(num)) return '零元整';

  const DIGITS = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'];
  const SMALL_UNITS = ['', '拾', '佰', '仟'];
  const BIG_UNITS = ['', '万', '亿', '万亿'];

  const negative = num < 0;
  // 以「分」为单位取整，避免浮点误差导致角 / 分丢失
  const cents = Math.round(Math.abs(num) * 100);
  const jiao = Math.floor(cents / 10) % 10;
  const fen = cents % 10;
  const integer = Math.floor(cents / 100);

  // 整数部分：逐位输出，单位按位次取「万 / 亿」+「拾 / 佰 / 仟」，中间连续 0 只补一个「零」
  let integerText = '';
  let pendingZero = false;
  const digitCount = integer === 0 ? 1 : Math.floor(Math.log10(integer)) + 1;
  for (let position = digitCount - 1; position >= 0; position -= 1) {
    const digit = Math.floor(integer / 10 ** position) % 10;
    if (digit === 0) {
      if (integerText) pendingZero = true;
      continue;
    }
    if (pendingZero) {
      integerText += '零';
      pendingZero = false;
    }
    const unit = position < 4
      ? SMALL_UNITS[position] ?? ''
      : (SMALL_UNITS[position % 4] ?? '') + (BIG_UNITS[Math.floor(position / 4)] ?? '');
    integerText += (DIGITS[digit] ?? '') + unit;
  }
  if (!integerText) integerText = '零';

  // 角分：仅非 0 时输出；无分时补「整」
  let fractionText = '';
  if (jiao > 0) fractionText += (DIGITS[jiao] ?? '') + '角';
  if (fen > 0) fractionText += (DIGITS[fen] ?? '') + '分';
  if (fen === 0) fractionText += '整';

  return `${negative ? '负' : ''}${integerText}元${fractionText}`;
}
