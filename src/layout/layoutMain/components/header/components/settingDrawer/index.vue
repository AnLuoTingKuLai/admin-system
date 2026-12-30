<template>
  <!-- 顶栏偏好设置：显示设置（暗夜/全屏/菜单/Mock）与主题色 -->
  <a-drawer
    title="设置"
    :visible="visible"
    :mask="props.mask"
    :width="300"
    :footer="false"
    @cancel="handleCancel"
  >
    <div class="setting-drawer-content">
      <a-space
        direction="vertical"
        :size="16"
      >
        <a-divider orientation="center">
          显示设置
        </a-divider>
        <!-- 暗夜模式：从顶栏快捷工具收纳至设置抽屉，切换动画以开关点击位置为圆心 -->
        <div class="w-full flex items-center justify-between">
          <span class="text-sm text-[var(--color-text-2)]">暗夜模式</span>
          <a-switch
            :model-value="isDarkMode"
            @change="onDarkModeChange"
          />
        </div>
        <!-- 全屏：状态跟随 fullscreenchange 事件，用户按 Esc 退出时开关也能同步 -->
        <div class="w-full flex items-center justify-between">
          <span class="text-sm text-[var(--color-text-2)]">全屏</span>
          <a-switch
            :model-value="isFullscreen"
            @change="toggleFullScreen"
          />
        </div>
        <div class="w-full flex items-center justify-between">
          <span class="text-sm text-[var(--color-text-2)]">展开悬浮</span>
          <a-switch
            :model-value="siderMenuFloat"
            @change="onSiderMenuFloatChange"
          />
        </div>
        <!-- Mock 开关仅开发环境展示，切换后刷新页面生效 -->
        <div
          v-if="isDev"
          class="w-full flex items-center justify-between"
        >
          <span class="text-sm text-[var(--color-text-2)]">启用 Mock</span>
          <a-switch
            :model-value="mockEnabled"
            @change="onMockEnabledChange"
          />
        </div>
        <a-divider orientation="center">
          主题色
        </a-divider>
        <a-color-picker
          :model-value="themeColor"
          hide-trigger
          show-history
          show-preset
          disabled-alpha
          @change="onThemeColorChange"
        />
      </a-space>
    </div>
  </a-drawer>
</template>

<script setup lang="ts">
/**
 * 顶栏设置抽屉：集中维护主题、菜单、安全与开发偏好。
 */
import { useSettingStore } from '@/store';
import { applyDarkMode, getStoredDarkMode } from '@/utils/colorMode';

interface Props {
  mask?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  mask: true
});

const visible = defineModel<boolean>('visible', { default: false });
const settingStore = useSettingStore();

// ====== 全屏（原顶栏快捷工具，收纳至设置抽屉） ======

// 是否全屏，以 fullscreenchange 事件为准：用户按 Esc 退出浏览器全屏时状态也能同步
const isFullscreen = ref(false);

const syncFullscreenState = () => {
  isFullscreen.value = Boolean(document.fullscreenElement);
};

onMounted(() => document.addEventListener('fullscreenchange', syncFullscreenState));
onBeforeUnmount(() => document.removeEventListener('fullscreenchange', syncFullscreenState));

const toggleFullScreen = () => {
  if (document.fullscreenElement) {
    document.exitFullscreen();
  } else {
    document.documentElement.requestFullscreen();
  }
};

// ====== 暗夜模式（原顶栏快捷工具，收纳至设置抽屉） ======

// 是否暗黑模式（读取本地缓存，刷新后保持；应用启动时已在 main.ts 统一恢复）
const isDarkMode = ref(getStoredDarkMode());

/**
 * 切换暗黑模式（带圆形扩散动画）：
 * 以点击位置为圆心，通过 View Transitions API 对新旧主题快照做 clip-path 圆形裁剪；
 * 浏览器不支持时直接切换。动画样式见 src/assets/style/global.less
 * @param {boolean} mode - 是否开启暗黑模式
 * @param {Event} ev - 开关的 change 事件（取点击坐标作为圆心）
 */
const toggleDarkMode = (mode: boolean, ev?: Event) => {
  const mouseEvent = ev as MouseEvent;
  const x = mouseEvent?.clientX ?? window.innerWidth / 2;
  const y = mouseEvent?.clientY ?? 0;
  // 点击位置到视窗最远角的距离作为结束半径，保证圆形能覆盖全屏
  const endRadius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.documentElement.style.setProperty('--x', `${x}px`);
  document.documentElement.style.setProperty('--y', `${y}px`);
  document.documentElement.style.setProperty('--r', `${endRadius}px`);

  const startViewTransition = (document as Document & {
    startViewTransition?: (callback: () => void) => void;
  }).startViewTransition;
  if (startViewTransition) {
    startViewTransition.call(document, () => {
      isDarkMode.value = mode;
    });
  } else {
    isDarkMode.value = mode;
  }
};

const onDarkModeChange = (value: string | number | boolean, ev: Event) => {
  toggleDarkMode(Boolean(value), ev);
};

watch(() => isDarkMode.value, (val) => {
  applyDarkMode(val);
}, { immediate: true });

const isDev = import.meta.env.DEV;

const themeColor = computed(() => settingStore.themeColor);
const siderMenuFloat = computed(() => settingStore.siderMenuFloat);
const mockEnabled = computed(() => settingStore.mockEnabled);

const onThemeColorChange = (color: string) => {
  settingStore.themeColorChange(color);
};

const onSiderMenuFloatChange = (value: string | number | boolean) => {
  settingStore.siderMenuFloatChange(Boolean(value));
};

const onMockEnabledChange = (value: string | number | boolean) => {
  settingStore.mockEnabledChange(Boolean(value));
  window.location.reload();
};

const handleCancel = () => {
  visible.value = false;
};
</script>

<style lang="less" scoped>
:deep(.arco-color-picker) {
  display: flex;
  justify-content: center;
}
</style>
