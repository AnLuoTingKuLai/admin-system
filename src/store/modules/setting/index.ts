import { generate, getRgbStr } from '@arco-design/color';
import { isEnvMockEnabled, getStoredMockEnabled, setMockEnabled } from '@/mock/utils';

interface SettingState {
  // 主题色
  themeColor: string;
  // 侧边菜单展开是否悬浮
  siderMenuFloat: boolean;
  // 是否启用 Mock
  mockEnabled: boolean;
}

const DEFAULT_THEME_COLOR = '#165DFF';
const LEGACY_THEME_COLOR_KEY = 'app_theme_color';

const getDefaultThemeColor = () => {
  return localStorage.getItem(LEGACY_THEME_COLOR_KEY) || DEFAULT_THEME_COLOR;
};

const useSettingStore = defineStore('pinia-setting', {
  persist: {
    omit: ['mockEnabled']
  },
  state: (): SettingState => ({
    themeColor: getDefaultThemeColor(),
    siderMenuFloat: false,
    // 开关显示用户手动设置的状态；未设置过时回退到 .env 中的默认值
    mockEnabled: getStoredMockEnabled() ?? isEnvMockEnabled()
  }),

  actions: {
    setInfo (partial: Partial<SettingState>) {
      this.$patch(partial);
    },
    resetInfo () {
      this.$reset();
      this.applyThemeColor();
    },
    applyThemeColor (color?: string) {
      const themeColor = color || this.themeColor;
      if (!themeColor) return;
      const list = generate(themeColor, { list: true }) as string[];
      list.forEach((c, index) => {
        const rgbStr = getRgbStr(c);
        document.body.style.setProperty(`--primary-${index + 1}`, rgbStr);
      });
    },
    themeColorChange (color: string) {
      this.themeColor = color;
      this.applyThemeColor(color);
    },
    siderMenuFloatChange (value: boolean) {
      this.siderMenuFloat = value;
    },
    mockEnabledChange (value: boolean) {
      this.mockEnabled = value;
      setMockEnabled(value);
    }
  }
});

export default useSettingStore;
