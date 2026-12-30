/**
 * 认证授权接口：登录获取令牌，以及获取当前用户菜单与权限。
 * 当前后端未接通，两个方法先用 Promise 返回写死数据。
 */
import type {
  GetAuthMeResult,
  PostLoginParams,
  PostLoginResult
} from '@/api/types/authApi';

/** 账号密码登录：当前不请求远端，按账号返回写死令牌 */
export function postLogin (params: PostLoginParams): Promise<PostLoginResult> {
  // 用账号拼出可区分的本地令牌，方便后续切换真实接口时对照
  const username = params.username || 'user';
  return Promise.resolve({
    accessToken: `mock-access-token-${username}`,
    refreshToken: `mock-refresh-token-${username}`,
    expiresIn: 7200,
    tokenType: 'Bearer'
  });
}

/** 获取当前用户菜单与权限：当前返回空数组；开启 VITE_NOT_SYSTEM_PERMISSIONS 时菜单改由本地路由生成 */
export function getAuthMe (): Promise<GetAuthMeResult> {
  return Promise.resolve({
    permissionTree: [],
    permissions: []
  });
}
