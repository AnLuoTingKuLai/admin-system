import 'virtual:uno.css';
import WujieVue from 'wujie-vue3';
import ArcoVue from '@arco-design/web-vue';
import '@arco-design/web-vue/dist/arco.css';
import ArcoVueIcon from '@arco-design/web-vue/es/icon';
import '@/api/interceptor';
import directives from '@/directive';
import components from '@/components';
import '@/assets/iconfont/iconfont.css';
import { initVersionCheck } from '@/utils/versionCheck';
import { initCrossTabSync } from '@/utils/crossTabSync';
import store, { useSettingStore, useUserStore } from '@/store';
import { applyDarkMode, getStoredDarkMode } from '@/utils/colorMode';
import App from './App.vue';
import router from './router';

initVersionCheck(router);
initCrossTabSync();
const app = createApp(App);
app.use(WujieVue);
app.use(ArcoVue, {});
app.use(ArcoVueIcon);
app.use(store);
app.use(router);
app.use(components);
app.use(directives);

const settingStore = useSettingStore();
settingStore.applyThemeColor();
// 启动时恢复暗黑模式（登录页不经过布局内的切换开关，需在入口统一应用）
applyDarkMode(getStoredDarkMode());

export function render (container?: HTMLElement) {
  // 如果传入容器，就挂载到子应用容器；否则挂载到默认 #app
  const mountPoint = container ? container.querySelector('#app') : document.querySelector('#app');
  if (mountPoint) {
    app.mount(mountPoint);
  }
  return app;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
if ((window as any).__POWERED_BY_WUJIE__) {
  const _token = (window as any).__WUJIE.provide.props.token;
  // ✅ 如果存在 _token，可以存入 pinia / vuex / localStorage

  // 子应用挂载
  (window as any).__WUJIE_MOUNT = (props: any) => {
    render(props?.container);

    if (_token) {
      const userStore = useUserStore();
      userStore.setInfo({ token: _token });
    }
    console.log('无界 __WUJIE PARENT TOKEN=====', _token);
  };

  // 子应用卸载
  (window as any).__WUJIE_UNMOUNT = () => {
    const appRoot = document.querySelector('#app');
    if (appRoot) appRoot.innerHTML = '';
  };
} else {
  // const userStore = useUserStore();
  // const _token = userStore.token;
  render();
}
/* eslint-enable @typescript-eslint/no-explicit-any */
