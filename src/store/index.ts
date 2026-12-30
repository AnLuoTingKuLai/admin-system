import piniaPluginPersistedstate from 'pinia-plugin-persistedstate';
import useAppStore from './modules/app';
import useUserStore from './modules/user';
import useLockStore from './modules/lock';
import useTabBarStore from './modules/tabBar';
import useSettingStore from './modules/setting';
// 引入持久化插件

const pinia = createPinia();
// pinia使用
pinia.use(piniaPluginPersistedstate);
export { useAppStore, useUserStore, useTabBarStore, useSettingStore, useLockStore };
export default pinia;
