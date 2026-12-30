import type { RouteRecordNormalized } from 'vue-router';
import { createRouter, createWebHashHistory } from 'vue-router';
import { setupRouterGuard } from './guards';
import { collectHideInMenuCodes, filterHiddenRoutes } from './utils/hideInMenu';
// 读取 modules目录下的所有文件 组成数组

function formatModules (_modules: any, result: RouteRecordNormalized[]) {
  Object.keys(_modules).forEach((key) => {
    const defaultModule = _modules[key].default;
    if (!defaultModule) return;
    if (defaultModule.filterRouter) return;
    const moduleList = Array.isArray(defaultModule)
      ? [...defaultModule]
      : [defaultModule];
    result.push(...moduleList);
  });
  const sortedRoutes = result.sort((a, b) => {
    // order 为 0 时必须生效，不能用 || 回退成默认排序
    const aOrder = (a?.meta?.order ?? 9999) as number;
    const bOrder = (b?.meta?.order ?? 9999) as number;
    return aOrder - bOrder;
  });
  return sortedRoutes;
}

const modules = import.meta.glob('./routes/modules/*.ts', { eager: true });
const allAppRoutes: RouteRecordNormalized[] = formatModules(modules, []);
/** 供后台菜单过滤使用，基于未裁剪的静态路由表计算 */
const hiddenMenuCodes = collectHideInMenuCodes(allAppRoutes);
const appRoutes: RouteRecordNormalized[] = filterHiddenRoutes(allAppRoutes);

// 默认的router
const defaultModules = import.meta.glob('./routes/default/*.ts', { eager: true });
const defaultRoutes: RouteRecordNormalized[] = formatModules(defaultModules, []);
const router = createRouter({
  // 不要修改成History 要不弄微服务嵌套的是活 History路由有坑
  history: createWebHashHistory(import.meta.env.VITE_BASE_URL),
  routes: [
    ...defaultRoutes
  ]
});

setupRouterGuard(router);

export {
  allAppRoutes,
  appRoutes,
  defaultRoutes,
  hiddenMenuCodes
};
export default router;
