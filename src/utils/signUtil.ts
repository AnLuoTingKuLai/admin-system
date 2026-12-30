/**
 * 网关 HMAC-SHA256 请求签名：按 canonical 字符串计算 X-Sign。
 */
import CryptoJS from 'crypto-js';

export interface GenerateSignParams {
  appId: string;
  secret: string;
  timestamp: number;
  nonce: string;
  method: string;
  path: string;
  query?: Record<string, unknown>;
}

/** 从 axios 请求上下文提取验签所需字段 */
export interface GetRequestSignHeadersParams {
  url: string;
  method?: string;
  /** GET 业务 query；POST 不参与签名时传空对象 */
  params: Record<string, unknown>;
  /** 非 GET 时 URL 上的 query（axios config.params） */
  urlParams?: Record<string, unknown>;
}

export interface RequestSignHeaders {
  'X-App-Id': string;
  'X-Timestamp': string;
  'X-Nonce': string;
  'X-Sign': string;
}

/**
 * 签名诊断详情（记录实际参与签名的数据与最终签名）
 */
export interface SignDetail {
  appId: string;
  timestamp: number;
  nonce: string;
  method: string;
  path: string;
  /** 实际用于签名的参数集合 */
  signParams: Record<string, unknown>;
  /** 待签名的 canonical 规范化字符串 */
  canonicalString: string;
  /** 最终计算出的签名值 (X-Sign) */
  sign: string;
  /** 注入的完整签名请求头 */
  headers: RequestSignHeaders;
}

export interface RequestSignResult {
  headers: RequestSignHeaders;
  detail: SignDetail;
}

/**
 * 规范化 query 参数：key 字母升序，同 key 多 value 按 value 字母升序，拼接为 k1=v1&k2=v2。
 * 空值（''、null、undefined）跳过：axios 序列化时会丢弃这些参数，签名需与实际请求一致。
 */
function buildCanonicalQuery (query: Record<string, unknown> = {}): string {
  return Object.keys(query)
    .sort()
    .flatMap((key) => {
      const value = query[key];
      const values = Array.isArray(value) ? [...value].sort() : [value];
      return values
        .filter((item) => item !== '' && item !== null && item !== undefined)
        .map((item) => `${key}=${String(item)}`);
    })
    .join('&');
}

/**
 * 构建待签名的 canonical 字符串。
 */
function buildCanonical (params: GenerateSignParams): string {
  const canonicalQuery = buildCanonicalQuery(params.query);
  return [
    `appId=${params.appId}`,
    `timestamp=${params.timestamp}`,
    `nonce=${params.nonce}`,
    `method=${params.method.toUpperCase()}`,
    `path=${params.path}`,
    `query=${canonicalQuery}`
  ].join('\n');
}

/**
 * 计算 HMAC-SHA256 签名，返回小写十六进制字符串。
 */
async function getSign (params: GenerateSignParams): Promise<string> {
  const canonical = buildCanonical(params);
  return CryptoJS.HmacSHA256(canonical, params.secret).toString(CryptoJS.enc.Hex);
}

/**
 * 解析 URL query 字符串为对象。
 */
function parseQueryString (queryString?: string): Record<string, string> {
  if (!queryString) {
    return {};
  }
  return Object.fromEntries(new URLSearchParams(queryString));
}

/**
 * 解析网关验签 path：开发代理会去掉 /api、/apiExt 前缀，签名需与网关侧一致。
 */
function resolveSignPath (urlPath: string): string {
  return urlPath;
}

/**
 * 计算签名并返回请求头及完整的诊断信息
 */
async function getRequestSignResult (
  options: GetRequestSignHeadersParams
): Promise<RequestSignResult> {
  const appId = import.meta.env.VITE_CHANNEL_CODE;
  const secret = import.meta.env.VITE_CHANNEL_KEY;
  const timestamp = Date.now();
  const nonce = CryptoJS.lib.WordArray.random(16).toString(CryptoJS.enc.Hex);
  const method = (options.method || 'GET').toUpperCase();
  const rawUrl = options.url || '';
  const [urlPath = '', urlQueryString] = rawUrl.split('?');
  const signPath = resolveSignPath(urlPath);
  const urlQuery = parseQueryString(urlQueryString);
  const isGet = method === 'GET';
  const signQuery = isGet
    ? { ...urlQuery, ...options.params }
    : { ...urlQuery, ...(options.urlParams || {}) };

  const signParamsObj: GenerateSignParams = {
    appId,
    secret,
    timestamp,
    nonce,
    method,
    path: signPath,
    query: signQuery
  };

  const canonicalString = buildCanonical(signParamsObj);
  const sign = CryptoJS.HmacSHA256(canonicalString, secret).toString(CryptoJS.enc.Hex);

  const headers: RequestSignHeaders = {
    'X-App-Id': appId,
    'X-Timestamp': String(timestamp),
    'X-Nonce': nonce,
    'X-Sign': sign
  };

  const detail: SignDetail = {
    appId,
    timestamp,
    nonce,
    method,
    path: signPath,
    signParams: signQuery,
    canonicalString,
    sign,
    headers
  };

  return { headers, detail };
}

/**
 * 根据请求信息生成网关验签请求头（X-App-Id / X-Timestamp / X-Nonce / X-Sign）。
 */
async function getRequestSignHeaders (
  options: GetRequestSignHeadersParams
): Promise<RequestSignHeaders> {
  const { headers } = await getRequestSignResult(options);
  return headers;
}

export default {
  getSign,
  buildCanonical,
  getRequestSignHeaders,
  getRequestSignResult,
  buildCanonicalQuery,
  parseQueryString,
  resolveSignPath
};
