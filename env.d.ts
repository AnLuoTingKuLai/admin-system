/// <reference types="vite/client" />
declare module '*.vue' {
  import { DefineComponent } from 'vue';
  const component: DefineComponent<any, any, any>;
  export default component;
}

interface ImportMetaEnv {
  readonly VITE_MODE: string,
  readonly VITE_BASE_URL: string,
  readonly VITE_API_BASE_URL: string,
  /** 为 true 时关闭后台菜单权限，改用本地静态路由 */
  readonly VITE_NOT_SYSTEM_PERMISSIONS: string
}

declare const __APP_BUILD_TIME__: number;

interface TableData {
  data: any,
  num: number,
  size: number,
  total: number,
}
