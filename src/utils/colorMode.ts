/**
 * 暗黑模式（Arco 官方暗色主题）：
 * 通过 body[arco-theme='dark'] 切换整套 CSS 变量，开关状态持久化到 localStorage。
 * 应用启动时（main.ts）与布局内切换开关（settingDrawer）共用本模块。
 */

/** 暗黑模式本地缓存 key */
export const COLOR_MODE_STORAGE_KEY = 'app-color-mode';

/** 读取本地缓存的暗黑模式开关状态 */
export const getStoredDarkMode = (): boolean => localStorage.getItem(COLOR_MODE_STORAGE_KEY) === 'dark';

/**
 * 应用/关闭暗黑模式并持久化
 * @param {boolean} enable - 是否开启暗黑模式
 */
export const applyDarkMode = (enable: boolean) => {
  if (enable) {
    document.body.setAttribute('arco-theme', 'dark');
  } else {
    document.body.removeAttribute('arco-theme');
  }
  localStorage.setItem(COLOR_MODE_STORAGE_KEY, enable ? 'dark' : 'light');
};
