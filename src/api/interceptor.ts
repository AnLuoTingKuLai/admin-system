import type { InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import axios from 'axios';
import { cloneDeep } from 'lodash-es';
import { useUserStore } from '@/store';
import signUtil from '@/utils/signUtil';
import { mockApiList } from '@/mock/index';
import { isMockEnabled } from '@/mock/utils';

const MessageDurationTime = 5 * 1000;

/**
 * 统一接口响应信封，与 Apifox 模型 RLoginResponse 对齐。
 */
export interface HttpResponse<T = unknown> {
  /** 业务是否成功 */
  success?: boolean;

  /** 响应状态码（100103 = accessToken 过期） */
  code?: number;

  /** 响应消息 */
  message?: string;

  /** 前端主提示 */
  tip?: string;

  /** 提示展示类型 */
  tipType?: string;

  /** 失败原因 */
  cause?: string;

  /** 建议处理动作 */
  action?: string;

  /** 业务数据 */
  data: T;
}

declare module 'axios' {
  interface AxiosRequestConfig {
    /**
     * 为 true 时，业务错误跳过全局 Message.error 提示，
     * 并以 ApiError 形式 reject，供调用方自行 catch 处理。
     */
    manualError?: boolean;
  }
}

/**
 * 业务错误对象：携带服务端返回的全部信息，
 * 供调用方在 catch 中按场景自行处理。
 */
export class ApiError<T = unknown> extends Error {
  /** 服务端业务错误码 */
  code?: number;

  /** 服务端返回的业务数据 */
  data?: T;

  /** 服务端返回的完整响应体 */
  raw: HttpResponse<T>;

  constructor (raw: HttpResponse<T>) {
    super(raw.message || 'Error');
    this.name = 'ApiError';
    this.code = raw.code;
    this.data = raw.data;
    this.raw = raw;
  }
}

function handleTokenExpired () {
  const userStore = useUserStore();
  userStore.logoutCallBack();
  window.location.reload();
}

/**
 * 清洗参数中的空值（空字符串 / 空数组 / 空对象），
 * 避免把无效筛选条件传给后端；File 类型除外。
 */
function cleanEmptyParams<T extends Record<string, unknown>> (params: T): T {
  Object.keys(params).forEach((key) => {
    const value = params[key];
    if (
      value === '' ||
      (Array.isArray(value) && value.length === 0) ||
      (JSON.stringify(value) === '{}' && !(value instanceof File))
    ) {
      delete params[key];
    }
  });
  return params;
}

axios.defaults.timeout = 30 * 1000;

if (import.meta.env.VITE_API_BASE_URL) {
  axios.defaults.baseURL = import.meta.env.VITE_API_BASE_URL;
}
// 接口请求拦截器
axios.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const userStore = useUserStore();
    const isMockUrl = mockApiList.some((itemUrl) => {
      try {
        const reg = new RegExp(`^${itemUrl}(?:\\?.*)?$`);
        return reg.test(config.url || '');
      } catch (e) {
        return (config.url || '') === itemUrl;
      }
    });
    if (isMockEnabled() && isMockUrl) {
      config.baseURL = '/mock';
    }

    // 签名所用的业务参数：GET 取 query；POST 取 body 中 params 包装内的对象
    let signParams = cleanEmptyParams(cloneDeep(config.params) || {});

    if (config.method === 'get') {
      config.params = signParams;
    } else if (config.data?.params !== undefined) {
      // 约定：POST body 用 { params } 包装，此处拆包后作为真实 body；
      // 包装外的字段保留，避免被静默丢弃
      const { params: rawParams, ...restData } = config.data;
      signParams = cleanEmptyParams(cloneDeep(rawParams) || {});
      config.data = { ...restData, ...signParams };
    }

    // 签名 path 需与网关侧一致，baseURL 中的 /api/ 前缀不参与签名
    const signBaseURL = (config.baseURL ?? '').replace('/api/', '/');
    const { headers: signHeaders } = await signUtil.getRequestSignResult({
      url: `${signBaseURL}${config.url ?? ''}`,
      method: config.method,
      params: signParams,
      urlParams: config.params
    });
    if (!config.headers) {
      config.headers = {};
    }
    Object.assign(config.headers, signHeaders);
    // 请求头：登录后业务接口携带 Bearer Token
    const token = userStore.getToken();
    if (!config.headers) {
      config.headers = {};
    }
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    // do something
    return Promise.reject(error);
  }
);

// 接口返回拦截器
axios.interceptors.response.use(
  (response: AxiosResponse<HttpResponse>) => {
    const res = response.data;
    const userStore = useUserStore();
    // 如果有返回 token 则更新（兼容 Authorization 与历史 TOKEN 头）
    const authorization =
      response.headers.authorization ||
      response.headers.Authorization;
    if (authorization) {
      const tokenValue = authorization.startsWith('Bearer ')
        ? authorization.slice(7)
        : authorization;
      userStore.setToken(tokenValue);
    }
    // 业务成功判定：python-system 信封 code === 200；兼容历史 code === 0
    const isSuccess = res.code === 0 || res.code === 200;
    if (isSuccess) {
      return {
        ...response,
        data: res.data
      };
    }

    const errorMsg = res.message || 'Error';

    // 当前无刷新令牌接口：accessToken 过期直接登出
    if (res.code === 100103) {
      handleTokenExpired();
      return Promise.reject(new Error(errorMsg || '登录已过期，请重新登录'));
    }

    // 业务错误：非 0 错误码统一走错误提示与 reject
    if (res.code) {
      const isManualError = response.config.manualError === true;

      // 未标记手动处理时，仍走统一错误提示
      if (!isManualError) {
        Message.error({
          content: errorMsg,
          duration: MessageDurationTime
        });
      }
      return isManualError
        ? Promise.reject(new ApiError(res))
        : Promise.reject(new Error(errorMsg));
    }

    // 文件下载响应（content-disposition）：返回完整 response，调用方需自行读取 blob 与文件名
    if (response.headers && response.headers['content-disposition']) {
      return response;
    }
    // 非标准响应体（无 code 字段）：保持与成功分支一致的返回结构
    return {
      ...response,
      data: res.data
    };
  },
  (error) => {
    Message.error({
      content: error.message || 'Request Error',
      duration: MessageDurationTime
    });
    return Promise.reject(error);
  }
);
