/** ------------------- 类型定义 ------------------- */

/** 随机整数参数 */
export interface RandomIntOptions {
  min?: number; // 最小值，默认 0
  max?: number; // 最大值，默认 10000
}

/** 随机字符串参数 */
export interface RandomStringOptions {
  length?: number; // 字符串长度，默认 6
  chars?: string; // 可选字符集，默认字母和数字
}

/** 随机中文参数 */
export interface RandomChineseOptions {
  prefix?: string,
  length?: number; // 中文字符个数，默认 2
}

/** ------------------- 函数实现 ------------------- */

/**
 * 生成随机整数
 * @param options 配置项
 * @returns 随机整数
 */
export function randomInt (options: RandomIntOptions = {}): number {
  const { min = 0, max = 10000 } = options;
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * 生成随机字符串
 * @param options 配置项
 * @returns 随机字符串
 */
export function randomString (options: RandomStringOptions = {}): string {
  const { length = 6, chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789' } = options;
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * 生成随机中文字符串
 * @param options 配置项
 * @returns 随机中文字符串
 */
/** 简体中文常用字符库（可扩展） */
const CHINESE_PHRASES =
  '百折不挠一帆风顺入木三分亡羊补牢画龙点睛守株待兔自相矛盾刻舟求剑掩耳盗铃纸上谈兵床前明月光疑是地上霜举头望明月低头思故乡春眠不觉晓处处闻啼鸟夜来风雨声花落知多少千山鸟飞绝万径人踪灭孤舟蓑笠翁独钓寒江雪长风破浪会有时直挂云帆济沧海会当凌绝顶一览众山小海内存知己天涯若比邻人生自古谁无死留取丹心照汗青仰天大笑出门去我辈岂是蓬蒿人人生若只如初见此情可待成追忆只是当时已惘然取次花丛懒回顾半缘修道半缘君黄河之水天上来奔流到海不复回';

/**
 * 生成简体随机中文
 * @param options 配置项
 * @returns 随机中文字符串
 */
export function randomChinese (options: RandomChineseOptions = {}): string {
  const { length = 2 } = options;
  let result = options.prefix || '';
  const len = CHINESE_PHRASES.length;
  for (let i = 0; i < length; i++) {
    const index = Math.floor(Math.random() * len);
    result += CHINESE_PHRASES.charAt(index);
  }
  return result;
}

const MOCK_ENABLED_KEY = 'dev_mock_enabled';

/** 读取 .env 中的 VITE_DEV_MOCK 配置 */
export const isEnvMockEnabled = (): boolean => {
  const envMock = import.meta.env.VITE_DEV_MOCK;
  return envMock === true || envMock === 'true';
};

/** 读取本地缓存的 mock 开关，未设置过返回 null */
export const getStoredMockEnabled = (): boolean | null => {
  const stored = localStorage.getItem(MOCK_ENABLED_KEY);
  return stored !== null ? stored === 'true' : null;
};

/**
 * 实际是否启用 Mock
 * .env 中 VITE_DEV_MOCK=true 与抽屉开关为「或」关系，任一开启则启用；
 * production 构建下强制关闭，避免线上被 localStorage 开关误开
 */
export const isMockEnabled = (): boolean => {
  if (import.meta.env.VITE_MODE === 'production') return false;
  return isEnvMockEnabled() || (getStoredMockEnabled() ?? false);
};

/** 写入 mock 开关 */
export const setMockEnabled = (value: boolean): void => {
  localStorage.setItem(MOCK_ENABLED_KEY, String(value));
};

// 使用示例
// console.log(randomChinese({ length: 3 })); // 输出 3 个简体中文字符

/** ------------------- 使用示例 ------------------- */
/*
import { randomInt, randomString, randomChinese } from '@/utils/random';

const num = randomInt({ min: 1, max: 100 });   // 1~100 随机整数
const str = randomString({ length: 8 });       // 8位随机字符串
const zh  = randomChinese({ length: 3 });      // 3个随机中文
*/
