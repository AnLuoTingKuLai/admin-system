// router/guards.ts
import type { Router } from 'vue-router';
import type { PermitMenu } from '@/store/modules/app/types';
import { useUserStore, useAppStore, useTabBarStore } from '@/store';

// 按 code 在权限菜单树中查找节点（隐藏菜单已被过滤，查不到则返回 null）
const findMenuNodeByCode = (tree: PermitMenu[], code: string): PermitMenu | null => {
  for (const node of tree) {
    if (node.code === code) return node;
    if (node.children?.length) {
      const found = findMenuNodeByCode(node.children, code);
      if (found) return found;
    }
  }
  return null;
};

export async function setupRouterGuard (router: Router) {
  let isRouterRestored = false;
  let lastToken: string | null = null;

  // 页面刷新的时候
  router.beforeEach(async (to, from, next) => {
    if (to.meta.public) return next();

    const userStore = useUserStore();
    const appStore = useAppStore();

    // token 由空变有（重新登录后），重置路由恢复标记，确保重新获取用户信息
    if (userStore.token && !lastToken) {
      isRouterRestored = false;
    }
    lastToken = userStore.token || null;

    // 已登录但需强制修改密码，且目标不是登录页，则拦截到登录页
    if (userStore.token && userStore.forceChangePassword && to.path !== '/login') {
      return next('/login');
    }

    // 已登录且无需强制修改密码时访问登录页，重定向到首页
    if (userStore.token && to.path === '/login' && !userStore.forceChangePassword) {
      return next({ name: 'welcome' });
    }

    // 如果用户登录过就更新下路由
    if (userStore.token && !isRouterRestored) {
      // 关闭后台权限：刷新时先从本地路由重建菜单（不依赖接口 permissionTree）
      if (import.meta.env.VITE_NOT_SYSTEM_PERMISSIONS) {
        await appStore.initPermitMenuList();
      }
      // 每次进入恢复流程都重新拉取用户信息（登录后、F5 刷新都需要最新数据）
      try {
        await userStore.fetchUserInfo();
      } catch {
        userStore.logoutCallBack();
        return next('/login');
      }
      const formRouter = await appStore.resetRouter(router);
      isRouterRestored = true;

      if (!appStore.permitMenuList?.length) {
        next({ name: 'welcome' });
        return;
      }

      if (from.fullPath === '/' && to.name === 'login') {
        next({
          name: formRouter?.name || 'welcome'
        });
        return;
      }
      if (from.name === 'login') {
        next({
          name: formRouter?.name || 'welcome'
        });
        return;
      }
      if (to.name !== 'login') {
        next({ ...to, replace: true });
        return;
      }
    }
    if (!userStore.token && to.path !== '/login') {
      return next('/login');
    }

    // 动态路由恢复完成后，访问不存在的路由跳转 404
    if (to.matched.length === 0) {
      return next({ name: 'errorPage404', replace: true });
    }

    next();
  });
  router.afterEach(async (to, from) => {
    if (to.meta.public) return;

    const appStore = useAppStore();
    const topMenuKey = to.path.split('/')[1];
    // 根据路由信息切换导航栏信息
    if (
      topMenuKey &&
      topMenuKey !== from.path.split('/')[1]
    ) {
      await appStore.topMenuChange(topMenuKey);
    }
    // 同步当前菜单 key，并把对应菜单加入 tab 栏（隐藏菜单不在树中，查不到则跳过）
    if (to.name && to.name !== 'login') {
      await appStore.currentMenuKeyChange(to.name as string);
      const menuNode = findMenuNodeByCode(appStore.permitMenuList, String(to.name));
      if (menuNode) {
        useTabBarStore().addTag(menuNode);
      }
    }
  });
}
