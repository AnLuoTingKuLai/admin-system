/**
 * 日期展示格式化通用工具函数。
 */
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';

dayjs.extend(customParseFormat);

/**
 * 年月格式化：将 'YYYY-MM' 转换为 'YYYY年M月'（如 '2026-07' → '2026年7月'）。
 * @param period 年月字符串，格式非法时原样返回，空值返回 —
 */
export function formatMonth (period?: string | null): string {
  if (!period) return '—';
  // 严格解析：非法月份（如 13 月）、非法格式一律视为无效，原样返回
  const date = dayjs(period, ['YYYY-MM', 'YYYY-M'], true);
  return date.isValid() ? date.format('YYYY年M月') : period;
}
