<template>
  <div class="tab-bar-wrapper ">
    <!-- 刷新按钮 -->
    <a-tooltip
      content="刷新当前页"
      mini
    >
      <div
        class="action-btn"
        :class="{ 'is-loading': refreshing }"
        @click="onRefresh"
      >
        <icon-refresh />
      </div>
    </a-tooltip>

    <!-- 回到欢迎主页 -->
    <a-tooltip
      content="回到主页"
      mini
    >
      <div
        class="action-btn"
        @click="onGoHome"
      >
        <icon-home />
      </div>
    </a-tooltip>

    <!-- Tab 列表 -->
    <div
      ref="tabMainRef"
      class="tab-bar-main"
      @wheel="onWheel"
      @contextmenu.prevent="onTabContextMenu"
    >
      <div
        v-for="item in tagList"
        :key="item.code"
        :data-code="item.code"
        :class="['tab-item', { 'is-active': isActive(item), 'is-pinned': item.pinned }]"
        @click="onMenuChange(item)"
      >
        <icon-pushpin
          v-if="item.pinned"
          class="tab-pin"
        />
        <span class="tab-name">{{ item.name }}</span>
        <span
          v-if="!item.pinned && tagList.length > 1"
          class="tab-close"
          @click.stop="handleRemove(item)"
        >
          <icon-close />
        </span>
      </div>
    </div>

    <!-- 标签右键菜单（单例，teleport 到 body，避免污染 Tab 栏 flex 布局） -->
    <teleport to="body">
      <div
        v-if="ctxMenu.visible"
        class="tab-ctx-mask"
        @click="closeContextMenu"
        @contextmenu.prevent="closeContextMenu"
      />
      <div
        v-if="ctxMenu.visible"
        class="tab-ctx-menu"
        :style="{ left: `${ctxMenu.x}px`, top: `${ctxMenu.y}px` }"
      >
        <div
          v-for="option in ctxMenuOptions"
          :key="option.key"
          class="tab-ctx-menu__item"
          :class="{ 'is-disabled': option.disabled }"
          @click="onCtxOptionClick(option)"
        >
          <component
            :is="option.icon"
            class="tab-ctx-menu__icon"
          />
          <span>{{ option.label }}</span>
        </div>
      </div>
    </teleport>
  </div>
</template>

<script setup lang="ts">
/**
 * 主布局 Tab 栏：展示已打开页面标签，支持切换、关闭、刷新与批量关闭。
 * 数据来自 tabBarStore；切换/关闭 Tab 只负责触发路由跳转，
 * currentMenuKey 同步与新增 Tab 由路由守卫（router/guards）统一处理。
 */
import type { tabItme } from '@/store/modules/tabBar/types';
import { IconRefresh, IconClose, IconToLeft, IconPushpin } from '@arco-design/web-vue/es/icon';
import { useTabBarStore, useAppStore } from '@/store';

// === 状态 ===

const appStore = useAppStore();
const tabBarStore = useTabBarStore();
const route = useRoute();
const router = useRouter();

const refreshing = ref(false);
const tabMainRef = ref<HTMLElement>();

/** 右键菜单：单例，记录触发位置与目标标签 */
const ctxMenu = reactive({
  visible: false,
  x: 0,
  y: 0,
  target: null as tabItme | null
});

interface CtxMenuOption {
  key: string;
  label: string;
  icon: Component;
  disabled?: boolean;
  onClick: () => void;
}

// === 计算属性 ===

const tagList = computed(() => tabBarStore.tabBarList);

const ctxMenuOptions = computed<CtxMenuOption[]>(() => {
  const target = ctxMenu.target;
  if (!target) return [];

  return [
    {
      key: 'refresh',
      label: '刷新此标签',
      icon: IconRefresh,
      onClick: () => onRefreshTab(target)
    },
    {
      key: 'close',
      label: '关闭',
      icon: IconClose,
      disabled: target.pinned || tagList.value.length <= 1,
      onClick: () => handleRemove(target)
    },
    {
      key: 'close-others',
      label: '关闭其他',
      icon: IconClose,
      onClick: () => closeOthers(target)
    },
    {
      key: 'close-right',
      label: '关闭右侧',
      icon: IconToLeft,
      disabled: !hasRightTabs(target),
      onClick: () => closeRightTabs(target)
    },
    {
      key: 'pin',
      label: target.pinned ? '取消固定' : '固定标签',
      icon: IconPushpin,
      onClick: () => tabBarStore.togglePin(target)
    }
  ];
});

// === 事件处理 ===

const isActive = (item: tabItme) => item.code === route.name;

/** Tab 栏右键：定位目标标签并弹出单例菜单，防止菜单超出视口 */
const onTabContextMenu = (e: MouseEvent) => {
  const tabEl = (e.target as HTMLElement).closest<HTMLElement>('.tab-item');
  if (!tabEl) return;

  const target = tagList.value.find(item => item.code === tabEl.dataset.code);
  if (!target) return;

  const MENU_WIDTH = 160;
  const MENU_HEIGHT = ctxMenuOptions.value.length * 36 + 8;
  ctxMenu.x = Math.min(e.clientX, window.innerWidth - MENU_WIDTH - 8);
  ctxMenu.y = Math.min(e.clientY, window.innerHeight - MENU_HEIGHT - 8);
  ctxMenu.target = target;
  ctxMenu.visible = true;
};

const closeContextMenu = () => {
  ctxMenu.visible = false;
  ctxMenu.target = null;
};

const onCtxOptionClick = (option: CtxMenuOption) => {
  if (option.disabled) return;
  closeContextMenu();
  option.onClick();
};

// Esc 关闭右键菜单
const onCtxMenuKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape') closeContextMenu();
};

watch(
  () => ctxMenu.visible,
  (visible) => {
    if (visible) {
      window.addEventListener('keydown', onCtxMenuKeydown);
    } else {
      window.removeEventListener('keydown', onCtxMenuKeydown);
    }
  }
);

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onCtxMenuKeydown);
});

// 隐藏了原生滚动条，把鼠标纵向滚轮转成横向滚动（触控板横向滑动不受影响）
const onWheel = (e: WheelEvent) => {
  const el = tabMainRef.value;
  if (!el) return;
  const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
  el.scrollLeft += delta;
  e.preventDefault();
};

// 切换/新增 tab 时，把当前激活的 tab 滚进可视区
watch(
  () => route.name,
  async () => {
    await nextTick();
    tabMainRef.value?.querySelector('.tab-item.is-active')?.scrollIntoView({
      behavior: 'smooth',
      inline: 'nearest',
      block: 'nearest'
    });
  },
  { immediate: true }
);

const onMenuChange = (item: tabItme) => {
  // currentMenuKey 由路由守卫在导航后统一同步，这里只负责跳转
  router.push({ name: item.code });
};

const handleRemove = (item: tabItme) => {
  const wasActive = isActive(item);
  tabBarStore.deleteTag(item);
  // 关闭的是当前激活 tab 时，跳到 deleteTag 选出的相邻 tab
  if (wasActive && appStore.currentMenuKey) {
    router.replace({ name: appStore.currentMenuKey });
  }
};

// 通过 refreshKey 触发 keep-alive 视图重渲染，动画时长与 spin 关键帧一致
const onRefresh = () => {
  if (refreshing.value) return;
  refreshing.value = true;
  appStore.setInfo({ refreshKey: Date.now() });
  setTimeout(() => {
    refreshing.value = false;
  }, 600);
};

/**
 * 刷新指定标签：非当前标签先跳转过去再刷新 keep-alive 视图
 */
const onRefreshTab = (item: tabItme) => {
  if (isActive(item)) {
    onRefresh();
    return;
  }
  router.push({ name: item.code }).then(() => {
    setTimeout(onRefresh, 50);
  });
};

/** 指定标签右侧是否存在可关闭（未固定）的标签 */
const hasRightTabs = (item: tabItme) => {
  const index = tagList.value.findIndex(tab => tab.code === item.code);
  return tagList.value.some((tab, i) => i > index && !tab.pinned);
};

/**
 * 关闭指定标签右侧的所有未固定标签；
 * 若当前激活页被关闭，则跳转到右键点击的标签
 */
const closeRightTabs = (item: tabItme) => {
  const index = tagList.value.findIndex(tab => tab.code === item.code);
  if (index === -1) return;

  const remaining = tagList.value.filter((tab, i) => i <= index || tab.pinned);
  tabBarStore.setInfo({ tabBarList: remaining });

  if (!remaining.some(tab => isActive(tab))) {
    router.replace({ name: item.code });
  }
};

/**
 * 关闭其他标签：始终保留固定标签与目标标签；
 * 不传 target 时以当前激活标签为目标（供「更多」下拉使用）
 */
const closeOthers = (target?: tabItme) => {
  const current = target || tagList.value.find(item => isActive(item));
  if (!current) return;

  const remaining = tagList.value.filter(tab => tab.code === current.code || tab.pinned);
  tabBarStore.setInfo({ tabBarList: remaining });

  if (!isActive(current)) {
    router.replace({ name: current.code });
  }
};

// 跳转到欢迎主页
const onGoHome = () => {
  router.push({ name: 'welcome' });
};
</script>

<style scoped lang="less">
.tab-bar-wrapper {
  display: flex;
  align-items: center;
  height: 40px;
  padding: 0 8px;
  gap: 8px;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  border-radius: 4px;
  cursor: pointer;
  color: var(--color-text-2);
  background: var(--color-bg-2);
  border: 1px solid var(--color-neutral-3);
  transition: all 0.2s;

  &:hover {
    color: rgb(var(--primary-6));
    border-color: rgb(var(--primary-6));
  }

  &.is-loading {
    color: rgb(var(--primary-6));
    border-color: rgb(var(--primary-6));
    pointer-events: none;

    :deep(.arco-icon) {
      animation: spin 0.6s linear infinite;
    }
  }
}

// 右键菜单遮罩：透明全屏，点击或再次右键关闭
.tab-ctx-mask {
  position: fixed;
  inset: 0;
  z-index: 998;
}

.tab-ctx-menu {
  position: fixed;
  z-index: 999;
  min-width: 160px;
  padding: 4px;
  border-radius: 6px;
  background: var(--color-bg-popup, var(--color-bg-2));
  border: 1px solid var(--color-border);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);

  &__item {
    display: flex;
    align-items: center;
    gap: 8px;
    height: 32px;
    padding: 0 10px;
    border-radius: 4px;
    font-size: 13px;
    color: var(--color-text-1);
    cursor: pointer;
    user-select: none;
    transition: background-color 0.15s;

    &:hover {
      background: var(--color-fill-2);
    }

    &.is-disabled {
      color: var(--color-text-4);
      cursor: not-allowed;

      &:hover {
        background: transparent;
      }
    }
  }

  &__icon {
    font-size: 14px;
    flex-shrink: 0;
  }
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

.tab-bar-main {
  flex: 1;
  // flex 子项默认 min-width: auto，内容超宽时会把容器撑开而不是滚动，必须置 0
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 6px;
  height: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  // 隐藏滚动条，保留浏览器原生横向滚动（触控板滑动等）
  scrollbar-width: none;
  -ms-overflow-style: none;

  &::-webkit-scrollbar {
    display: none;
  }
}

.tab-item {
  position: relative;
  display: flex;
  align-items: center;
  height: 30px;
  padding: 0 12px;
  border-radius: 4px;
  cursor: pointer;
  user-select: none;
  color: var(--color-text-1);
  background: var(--color-bg-2);
  border: 1px solid var(--color-neutral-3);
  flex-shrink: 0;
  transition: all 0.2s;

  &:hover {
    border-color: var(--color-neutral-4);
  }

  &.is-active {
    color: #fff;
    background: rgb(var(--primary-6));
    border-color: rgb(var(--primary-6));
    font-weight: 500;

    .tab-close {
      color: rgb(255 255 255 / 80%);

      &:hover {
        color: #fff;
      }
    }
  }

  .tab-name {
    white-space: nowrap;
    line-height: 1;
  }

  .tab-pin {
    font-size: 12px;
    margin-right: 4px;
    color: var(--color-text-3);
    transform: rotate(-45deg);
  }

  &.is-active .tab-pin {
    color: rgb(255 255 255 / 85%);
  }

  .tab-close {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 0;
    opacity: 0;
    overflow: hidden;
    transition: all 0.2s ease;
    color: var(--color-text-3);
    font-size: 10px;

    &:hover {
      color: var(--color-text-2);
    }
  }

  // 悬停时展开关闭按钮，避免 Tab 栏常态过于拥挤
  &:hover .tab-close {
    width: 16px;
    opacity: 1;
    margin-left: 6px;
  }
}
</style>
