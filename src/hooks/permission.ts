/**
 * 权限判断 Hook：以 auth/me 返回的 permissions 作为全局权限池，供按钮/操作显隐控制。
 * 对外暴露 hasPermission，支持单个、多个及自定义权限池覆盖。
 */
import { useUserStore } from '@/store';

// ====== 类型定义 ======

export interface PermissionParams {
  permission: string | string[] // 权限点（单个或多个）
  mode?: 'some' | 'every' // 匹配模式：some=任意一个满足；every=全部满足
  source?: string[] | null // 自定义权限池（默认取 auth/me 的 permissions）
}

// ====== 常量 ======

/**
 * 临时按钮功能点白名单：后端 auth/me 暂未下发新页面的按钮权限码时，在此临时放行。
 * 后端配置完成并下发对应权限后，直接从本列表移除即可。
 */
const BUTTON_PERMISSION_WHITELIST = [] as const;

export default function usePermission () {
  const userStore = useUserStore();

  // ====== 状态 ======

  // auth/me 返回的 permissions 合并临时功能点白名单，作为默认按钮/操作权限池
  const userPermissions = computed(() => [...(userStore.permissions ?? []), ...BUTTON_PERMISSION_WHITELIST]);

  return {
    /**
     * 判断当前用户是否拥有指定权限。
     * @param param 权限编码、编码数组，或含 mode/source 的配置对象
     */
    hasPermission (param: string | string[] | PermissionParams): boolean {
      const allPermissions = userPermissions.value;
      let permissionKeys: string[] = [];
      let mode: PermissionParams['mode'] = 'some';
      let source: string[] = allPermissions;

      if (typeof param === 'string') {
        permissionKeys = [param];
      } else if (Array.isArray(param)) {
        permissionKeys = param;
      } else if (typeof param === 'object' && param !== null) {
        permissionKeys = Array.isArray(param.permission) ? param.permission : [param.permission];
        mode = param.mode ?? 'some';
        source = (param.source ?? allPermissions) as string[];
      }

      const flag = mode === 'every'
        ? permissionKeys.every(k => source.includes(k))
        : permissionKeys.some(k => source.includes(k));

      return flag;
    }
  };
}
