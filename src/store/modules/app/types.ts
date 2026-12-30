import type { RouteRecordNormalized } from 'vue-router';

export interface PermitMenu {
  code: string;
  name: string;
  icon?: string;
  title?: string;
  /** 节点类型：catalog / menu / button，与后端 permissionTree.type 对齐 */
  type?: string;
  children?: PermitMenu[];
  id?: string | number;
  /** 后端同级排序号（sortNo 越大越靠前）；仅后台权限模式使用 */
  sortNo?: number;
  meta?: RouteRecordNormalized['meta'];
  [key: string]: any;
}

export type PermitMap = Map<string, PermitMenu>;
export interface AppState {
  // 后台获取的菜单元数据
  permitMenuList: PermitMenu[];
  // 系统菜单
  serverMenuList:PermitMenu[]
  // 系统路由对象
  serveRouterList:RouteRecordNormalized[]
  // 顶部菜单栏目
  topMenuKey?: PermitMenu['name'],
  // 选中菜单目录
  currentMenuKey?:PermitMenu['name'],
  // 页面刷新 key
  refreshKey: number;
}
