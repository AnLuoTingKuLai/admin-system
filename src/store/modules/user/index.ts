/**
 * 用户会话状态：登录、拉取权限信息、本地会话恢复与退出。
 */
import type { UserState, PostLoginParams } from './types';
import { getAuthMe, postLogin } from '@/api/modules/authApi';
import { broadcastLogin, broadcastLogout } from '@/utils/crossTabSync';
import useAppStore from '../app';
import useTabBarStore from '../tabBar';

const useUserStore = defineStore('pinia-user', {
  persist: true,
  state: (): UserState => ({
    token: '',
    userId: undefined,
    userName: '',
    realName: '',
    deptId: undefined,
    deptName: '',
    roleIds: [],
    forceChangePassword: false,
    accessToken: '',
    refreshToken: '',
    expiresIn: 0,
    tokenType: '',
    permissions: []
  }),

  getters: {},

  actions: {
    setInfo (partial: Partial<UserState>) {
      this.$patch(partial);
    },
    resetInfo () {
      this.$reset();
    },
    setToken (token: string) {
      this.token = token;
      this.accessToken = token;
      localStorage.setItem('token', token);
    },
    getToken () {
      const _token = this.token || this.accessToken || localStorage.getItem('token');
      return _token;
    },

    /**
     * 登录：先拿令牌，菜单和权限交给后续 fetchUserInfo。
     * @param loginForm 登录表单
     */
    async login (loginForm: PostLoginParams) {
      const res = await postLogin(loginForm);
      const username = loginForm.username || '';
      this.setToken(res.accessToken);
      // 当前 getAuth 尚未返回用户资料，先用登录账号占位，避免顶栏空白
      this.setInfo({
        userId: username,
        userName: username,
        realName: username,
        refreshToken: res.refreshToken,
        expiresIn: res.expiresIn,
        tokenType: res.tokenType,
        forceChangePassword: false,
        permissions: []
      });
      broadcastLogin();
    },

    /** 刷新或登录后拉取菜单与权限；无 token 时视为未登录 */
    async fetchUserInfo () {
      if (!this.getToken()) {
        throw new Error('未登录');
      }
      const res = await getAuthMe();
      this.setInfo({
        permissions: res.permissions
      });
      const appStore = useAppStore();
      // 权限开关打开时，setPermitMenuList 会忽略接口树，改走本地路由
      await appStore.setPermitMenuList(res.permissionTree);
    },

    /** 当前无刷新令牌接口，直接失败并由调用方登出 */
    async doRefreshToken () {
      throw new Error('当前没有可用的刷新令牌接口');
    },

    logoutCallBack () {
      localStorage.removeItem('token');
      broadcastLogout();
      // 清空用户信息
      this.resetInfo();
      // 清空应用信息
      const appStore = useAppStore();
      appStore.resetInfo();
      // 清空 tabBar信息
      const tabBarStore = useTabBarStore();
      tabBarStore.resetInfo();
    },
    /** 退出：无登出接口，只清本地会话 */
    async logout () {
      this.logoutCallBack();
    }
  }
});

export default useUserStore;
