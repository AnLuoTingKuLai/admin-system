export function parseUrlParams (url: string): Record<string, string | number> {
  // 给 URL 一个 base，兼容浏览器 URL 构造函数
  const parsedUrl = new URL(url, 'http://localhost');

  const paramsObj: Record<string, string | number> = {};
  for (const [key, value] of parsedUrl.searchParams.entries()) {
    // 尝试转 number，如果不是数字就保留字符串
    const num = Number(value);
    paramsObj[key] = isNaN(num) ? value : num;
  }

  return paramsObj;
}
