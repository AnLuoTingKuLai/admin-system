/**
 * 浮点数与金额高精度安全计算工具
 * 解决原生 JavaScript IEEE 754 浮点数计算精度丢失问题（如 0.1 + 0.2 !== 0.3、19.9 * 100 !== 1990 等）。
 */

/**
 * 安全解析为数字，处理空值、字符串以及千分位字符
 */
export function toSafeNumber (val: unknown, fallback = 0): number {
  if (val === null || val === undefined || val === '') return fallback;
  if (typeof val === 'number') return isNaN(val) ? fallback : val;
  const cleaned = String(val).replace(/[¥,元\s]/g, '').trim();
  if (!cleaned) return fallback;
  const num = Number(cleaned);
  return isNaN(num) ? fallback : num;
}

/**
 * 获取数值的小数位数
 */
function getDecimalLength (num: number): number {
  const str = String(num);
  // 处理科学计数法，如 1e-7
  if (str.includes('e')) {
    const [base = '', exponent = '0'] = str.split('e');
    const [, decimalPart = ''] = base.split('.');
    const baseLen = decimalPart.length;
    const exp = -Number(exponent);
    return Math.max(0, baseLen + exp);
  }
  const [, dec = ''] = str.split('.');
  return dec.length;
}

/**
 * 将浮点数转换为整数（通过去除小数点字符串避免精度误差）
 */
function floatToInteger (num: number, targetDecimals: number): number {
  const isNegative = num < 0;
  const absStr = String(Math.abs(num));
  const [intPart = '0', decPart = ''] = absStr.split('.');
  const paddedDec = decPart.padEnd(targetDecimals, '0').slice(0, targetDecimals);
  const intVal = Number(`${intPart}${paddedDec}`);
  return isNegative ? -intVal : intVal;
}

/**
 * 精确加法运算
 * @example plus(0.1, 0.2) // 0.3
 */
export function plus (num1: unknown, num2: unknown): number {
  const n1 = toSafeNumber(num1);
  const n2 = toSafeNumber(num2);
  const d1 = getDecimalLength(n1);
  const d2 = getDecimalLength(n2);
  const maxDecimals = Math.max(d1, d2);
  const factor = Math.pow(10, maxDecimals);

  const int1 = floatToInteger(n1, maxDecimals);
  const int2 = floatToInteger(n2, maxDecimals);
  return (int1 + int2) / factor;
}

/**
 * 精确减法运算 (num1 - num2)
 * @example minus(0.3, 0.2) // 0.1
 */
export function minus (num1: unknown, num2: unknown): number {
  const n1 = toSafeNumber(num1);
  const n2 = toSafeNumber(num2);
  const d1 = getDecimalLength(n1);
  const d2 = getDecimalLength(n2);
  const maxDecimals = Math.max(d1, d2);
  const factor = Math.pow(10, maxDecimals);

  const int1 = floatToInteger(n1, maxDecimals);
  const int2 = floatToInteger(n2, maxDecimals);
  return (int1 - int2) / factor;
}

/**
 * 精确乘法运算
 * @example times(19.9, 100) // 1990
 */
export function times (num1: unknown, num2: unknown): number {
  const n1 = toSafeNumber(num1);
  const n2 = toSafeNumber(num2);
  const d1 = getDecimalLength(n1);
  const d2 = getDecimalLength(n2);
  const totalDecimals = d1 + d2;

  const int1 = floatToInteger(n1, d1);
  const int2 = floatToInteger(n2, d2);
  return (int1 * int2) / Math.pow(10, totalDecimals);
}

/**
 * 精确除法运算 (num1 / num2)
 * @param precision 保留的小数位，不传则返回精确除法结果
 * @example divide(35.55, 10) // 3.555
 */
export function divide (num1: unknown, num2: unknown, precision?: number): number {
  const n1 = toSafeNumber(num1);
  const n2 = toSafeNumber(num2);
  if (n2 === 0) {
    console.warn('[math.divide] 除数不能为 0');
    return 0;
  }

  const d1 = getDecimalLength(n1);
  const d2 = getDecimalLength(n2);
  const maxDecimals = Math.max(d1, d2);

  const int1 = floatToInteger(n1, maxDecimals);
  const int2 = floatToInteger(n2, maxDecimals);
  const result = int1 / int2;

  if (typeof precision === 'number' && precision >= 0) {
    return round(result, precision);
  }
  return result;
}

/**
 * 精确四舍五入（使用指数移位消除原生 1.005.toFixed(2) === "1.00" 的四舍六入五成双陷阱）
 * @param val 待舍入数字
 * @param precision 保留小数位数，默认 2
 * @example round(1.005, 2) // 1.01
 */
export function round (val: unknown, precision = 2): number {
  const num = toSafeNumber(val);
  const sign = num < 0 ? -1 : 1;
  const abs = Math.abs(num);
  const shifted = Number(`${abs}e+${precision}`);
  const rounded = Math.round(shifted);
  return sign * Number(`${rounded}e-${precision}`);
}
/**
 * 金额：元转分（用于接口提交以「分」为单位的金额整数）
 * @param yuan 元单位金额，支持 number 或 string，如 19.9
 * @returns 整数分，非法输入返回 0
 * @example yuanToFen('19.90') // 1990
 */
export function yuanToFen (yuan: unknown): number {
  const safeYuan = toSafeNumber(yuan, 0);
  return Math.round(times(safeYuan, 100));
}

/**
 * 金额：分转元（用于将接口返回的「分」转换为「元」展示或输入）
 * @param fen 分单位金额，如 1990
 * @param precision 保留小数位，默认 2
 * @returns 元单位数字，非法输入返回 0
 * @example fenToYuan(1990) // 19.9
 */
export function fenToYuan (fen: unknown, precision = 2): number {
  const safeFen = toSafeNumber(fen, 0);
  return divide(safeFen, 100, precision);
}

/**
 * 多数值安全连续求和
 * @example sum(0.1, 0.2, 0.3) // 0.6
 */
export function sum (...numbers: unknown[]): number {
  if (!numbers.length) return 0;
  return numbers.reduce<number>((acc, curr) => plus(acc, curr), 0);
}
