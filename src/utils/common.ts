/**
 * 通用工具方法集合：与业务无关的通用方法统一放这里。
 */

/**
 * 延迟等待工具：在需要延迟的逻辑前 await delay(ms) 即可。
 * 典型场景：操作成功后等待后端数据落库，再刷新列表。
 * @param ms 延迟毫秒数
 */
export const delay = (ms: number): Promise<void> =>
  new Promise(resolve => setTimeout(resolve, ms));
