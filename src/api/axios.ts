import type { AxiosRequestConfig, AxiosResponse } from 'axios';
import axios from 'axios';

async function get<T = any> (url: string, params?: object) {
  const res: AxiosResponse<T> = await axios.get<T>(url, params);
  if (res.data) return res.data;
  return res as T;
}

async function post<T = any, D = any> (
  url: string,
  params?: object,
  config?: AxiosRequestConfig<D>
) {
  const res: AxiosResponse<T> = await axios.post<T>(url, params, config);
  if (res.data) return res.data;
  return res as T;
}

export default {
  get,
  post
};
