import type { AppRouteRecordRaw } from '@/router/types';
import type { PermissionTreeNode } from '@/api/types/authApi';
import type { AppState, PermitMenu, PermitMap } from './types';
import type { Router, RouteRecordNormalized, RouteRecordRaw } from 'vue-router';
import { cloneDeep } from 'lodash-es';
import { DEFAULT_MENU_ICON } from '@/router/config';
import { appRoutes, hiddenMenuCodes } from '@/router';
import iconfontJson from '@/assets/iconfont/iconfont.json';
import { routeCodeMap } from '@/router/utils/routeCodeMap';
import { flattenRoutes } from '@/router/utils/flattenRoutes';
import { filterHiddenMenuTree } from '@/router/utils/hideInMenu';
import { orderRoutesByPermitTree } from '@/router/utils/orderRoutesByPermitTree';

/** 按路由 meta 解析 iconfont 类名；未配置时回退默认菜单图标 */
const resolveMenuIcon = (code: string, metaIcon?: string): string =>
  metaIcon || DEFAULT_MENU_ICON;

/** 本地 iconfont 可渲染的类名集合（icon- 前缀 + font_class） */
const AVAILABLE_ICON_CLASSES = new Set(
  iconfontJson.glyphs.map((glyph: { font_class: string }) => `icon-${glyph.font_class}`)
);

/**
 * 校验后端下发的菜单图标是否可渲染：
 * iconfont 类名（icon- 前缀）不在本地图标库时视为无效（如后端配置了未同步的图标），回退路由 meta.icon
 */
const isRenderableMenuIcon = (icon?: string): boolean => {
  if (!icon) return false;
  if (icon.startsWith('icon-')) return AVAILABLE_ICON_CLASSES.has(icon);
  return true;
};

// 本地路由转侧栏菜单
function mockRouterToMenu (tree: RouteRecordNormalized[]): PermitMenu[] {
  if (!Array.isArray(tree)) return [];
  return tree.map((node) => {
    const code = String(node.name);
    const routeChildren = node.children as RouteRecordNormalized[] | undefined;
    const menuChildren = routeChildren?.length ? mockRouterToMenu(routeChildren) : [];
    const newNode: PermitMenu = {
      code,
      icon: resolveMenuIcon(code, node.meta?.icon as string | undefined),
      name: (node.meta?.title || node.name) as string,
      type: menuChildren.length ? 'catalog' : 'menu'
    };
    if (menuChildren.length) {
      newNode.children = menuChildren;
    }
    return newNode;
  });
}

/**
 * 优化版路由过滤器
 * 1. 先把权限表转成 Map，提高匹配效率
 * 2. 纯函数，不修改原 route
 */
const buildPermitMap = (menus: PermitMenu[], permitMap:PermitMap) => {
  menus.forEach(m => {
    permitMap.set(m.code, m);
    if (m.children?.length) buildPermitMap(m.children, permitMap);
  });
  return permitMap;
};
export const filterRouter = (
  routerList: RouteRecordNormalized[],
  permitMenuList: PermitMenu[]
): RouteRecordNormalized[] => {
  // 提前构建 Map，避免多重循环
  let permitMap:PermitMap = new Map();
  permitMap = buildPermitMap(permitMenuList, permitMap);

  // 递归过滤权限（hideInMenu 已在 router/index.ts 组装 appRoutes 时处理）
  const filter = (routes: RouteRecordNormalized[]): RouteRecordNormalized[] => {
    const returnRouter = routes
      .map(route => {
        const routeName = String(route.name);
        // requiresAuth 为 false 时跳过权限校验，其余情况（true 或 undefined）均校验
        if (route.meta?.requiresAuth !== false) {
          const permit = permitMap.get(routeName);
          if (!permit) return null;
        }
        const filteredRoute = {
          ...route,
          children: route.children ? filter(route.children) : []
        };
        return filteredRoute;
      })
      .filter(Boolean) as RouteRecordNormalized[];
    return returnRouter;
  };

  return orderRoutesByPermitTree(filter(routerList), permitMenuList);
};

type AppRouteLike = RouteRecordNormalized | AppRouteRecordRaw;

const findFirstLeafRoute = (routerList: AppRouteLike[]): AppRouteLike | undefined => {
  const firstRoute = routerList[0];
  if (!firstRoute) return undefined;
  if (firstRoute.children?.length) {
    return findFirstLeafRoute(firstRoute.children as AppRouteLike[]) || firstRoute;
  }
  return firstRoute;
};

/**
 * 按权限树数组顺序深度优先，找第一个 type=menu 的节点（与侧栏首个可点击菜单一致）。
 */
const findFirstMenuFromPermitTree = (menus: PermitMenu[]): PermitMenu | undefined => {
  for (const node of menus) {
    if (node.type === 'menu') {
      return node;
    }
    if (node.children?.length) {
      const found = findFirstMenuFromPermitTree(node.children);
      if (found) return found;
    }
  }
  return undefined;
};

/** 登录默认页：优先权限树首个 menu，否则回退静态路由首个叶子 */
const resolveDefaultRoute = (
  permitMenuList: PermitMenu[],
  routerList: RouteRecordNormalized[]
): AppRouteLike | undefined => {
  const firstMenu = findFirstMenuFromPermitTree(permitMenuList);
  if (firstMenu) {
    const route = routeCodeMap.get(firstMenu.code);
    if (route) return route;
    return { name: firstMenu.code } as AppRouteLike;
  }
  return findFirstLeafRoute(routerList);
};

/**
 * 过滤掉指定 type 的节点
 * 并清理掉空 children
 */
export function filterMenuTree (
  list: PermitMenu[],
  preserveType?: string[]
): PermitMenu[] {
  return list
    .filter(item => preserveType?.includes(item.type as string)) // 过滤当前层 type
    .map(item => {
      // 深拷贝或新建一个对象，防止修改原数据
      const newItem: PermitMenu = { ...item };
      newItem.title = newItem.name || newItem.code;
      const routeNode = routeCodeMap.get(newItem.code);
      if (!isRenderableMenuIcon(newItem.icon)) {
        newItem.icon = resolveMenuIcon(newItem.code, routeNode?.meta?.icon as string | undefined);
      }

      // 有孩子节点格式化children
      if (newItem.children && newItem.children.length > 0) {
        newItem.children = filterMenuTree(newItem.children, preserveType);
      }
      // 如果过滤完没 children 则删除 children属性
      if (!newItem.children || newItem.children.length === 0) {
        delete newItem.children;
      }
      return newItem;
    });
}

// pinia对象
const useAppStore = defineStore('pinia-app', {
  persist: true,
  state: (): AppState => ({
    permitMenuList: [],
    serverMenuList: [],
    serveRouterList: [],
    topMenuKey: undefined,
    currentMenuKey: undefined,
    refreshKey: 0
  }),

  getters: {
    /**
     * 当前激活的一级菜单（顶部一级菜单与侧栏二级菜单联动数据源）：
     * 优先按选中菜单向上归属匹配，回退路由首段 topMenuKey，兜底第一个一级菜单
     */
    activeTopMenu (state): PermitMenu | undefined {
      const list = state.serverMenuList;
      if (!list.length) return undefined;
      const contains = (node: PermitMenu, code: string): boolean =>
        node.code === code || (node.children || []).some(child => contains(child, code));
      if (state.currentMenuKey) {
        const hit = list.find(item => contains(item, String(state.currentMenuKey)));
        if (hit) return hit;
      }
      return list.find(item => item.code === state.topMenuKey) || list[0];
    }
  },

  actions: {
    setInfo (partial: Partial<AppState>) {
      this.$patch(partial);
    },
    resetInfo () {
      this.$reset();
    },
    // 初始化系统菜单
    async initServerMenuList () {
      this.serverMenuList = filterMenuTree(this.permitMenuList, ['catalog', 'menu']);
    },
    clearServerMenuList () {
      this.serverMenuList = [];
      this.permitMenuList = [];
      this.topMenuKey = undefined;
      this.currentMenuKey = undefined;
    },
    async topMenuChange (code: PermitMenu['name']) {
      this.topMenuKey = code;
    },
    async currentMenuKeyChange (code: PermitMenu['name']) {
      this.currentMenuKey = code;
    },

    /** 关闭后台权限时：从本地静态路由构建菜单 */
    async initPermitMenuList () {
      if (!import.meta.env.VITE_NOT_SYSTEM_PERMISSIONS) return;
      await this.setPermitMenuList([]);
    },

    /**
     * 从登录或 getAuth 返回的 permissionTree 初始化权限菜单。
     * VITE_NOT_SYSTEM_PERMISSIONS 开启时忽略接口树，改用本地 appRoutes。
     */
    async setPermitMenuList (permissionTree: PermissionTreeNode[]) {
      let permitMenuList: PermitMenu[];
      if (import.meta.env.VITE_NOT_SYSTEM_PERMISSIONS) {
        permitMenuList = mockRouterToMenu([...appRoutes]);
      } else {
        permitMenuList = permissionTree as PermitMenu[];
      }
      this.permitMenuList = filterHiddenMenuTree(permitMenuList, hiddenMenuCodes);
      await this.initServerMenuList();
    },

    async resetRouter (router:Router) {
      // 根据权限过滤 router
      const routerList = filterRouter(
        cloneDeep(appRoutes),
        this.permitMenuList
      );

      // 根据权限 添加路由（业务页面拍平直接挂载在根布局下，保证 keep-alive 缓存与单视口稳定性）
      const flatRouteList = flattenRoutes(routerList);
      flatRouteList.forEach((route) => {
        router.addRoute(route as unknown as RouteRecordRaw);
      });
      this.serveRouterList = routerList;

      return resolveDefaultRoute(this.permitMenuList, routerList);
    }
  }
});

export default useAppStore;
