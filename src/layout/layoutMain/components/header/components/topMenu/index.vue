<!--
  顶栏一级菜单：点击跳转其首个叶子页面，二级及以下菜单由侧栏展示；
  菜单超出可视宽度时横向滚动（隐藏原生滚动条、纵向滚轮转横向），并在两侧展示滚动箭头。
-->
<template>
  <div class="layout-top-menu">
    <!-- 菜单溢出时展示的左右滚动按钮 -->
    <a-button
      v-if="menuScrollable"
      class="layout-top-menu__scroll-btn"
      type="text"
      size="small"
      shape="circle"
      :disabled="!canScrollLeft"
      @click="scrollMenu(-1)"
    >
      <template #icon>
        <icon-left />
      </template>
    </a-button>
    <a-menu
      ref="menuRef"
      class="layout-top-menu__menu"
      mode="horizontal"
      :selected-keys="activeTopMenuKey ? [activeTopMenuKey] : []"
      @menu-item-click="onTopMenuClick"
      @wheel="onMenuWheel"
    >
      <a-menu-item
        v-for="item in topMenuList"
        :key="item.code"
      >
        <template
          v-if="item.icon"
          #icon
        >
          <i
            class="iconfont layout-top-menu__icon"
            :class="item.icon"
          />
        </template>
        {{ item.title }}
      </a-menu-item>
    </a-menu>
    <a-button
      v-if="menuScrollable"
      class="layout-top-menu__scroll-btn"
      type="text"
      size="small"
      shape="circle"
      :disabled="!canScrollRight"
      @click="scrollMenu(1)"
    >
      <template #icon>
        <icon-right />
      </template>
    </a-button>
  </div>
</template>

<script setup lang="ts">
import type { PermitMenu } from '@/store/modules/app/types';
import { IconLeft, IconRight } from '@arco-design/web-vue/es/icon';
import { useAppStore } from '@/store';

const router = useRouter();
const appStore = useAppStore();

/** 顶部一级菜单数据源 */
const topMenuList = computed(() => appStore.serverMenuList || []);

/** 当前激活的一级菜单 key */
const activeTopMenuKey = computed(() => appStore.activeTopMenu?.code);

/** 深度优先取一级菜单下首个可跳转的叶子菜单 */
const findFirstLeafMenu = (menu: PermitMenu): PermitMenu => {
  const firstChild = menu.children?.[0];
  if (!firstChild) return menu;
  return findFirstLeafMenu(firstChild);
};

/** 点击顶部一级菜单：跳转到其首个叶子页面，侧栏随之切换到该一级菜单的子树 */
const onTopMenuClick = (key: string) => {
  const target = topMenuList.value.find(item => item.code === key);
  if (!target) return;
  const leaf = findFirstLeafMenu(target);
  router.push({ name: leaf.code });
};

// ====== 溢出横向滚动 ======

const menuRef = ref();

/** 菜单滚动容器（Arco 横向菜单实际滚动元素是 .arco-menu-inner） */
const getMenuScrollEl = () =>
  (menuRef.value?.$el as HTMLElement | undefined)?.querySelector('.arco-menu-inner') ?? null;

// 滚动按钮：仅溢出时展示，滚动到边缘时禁用对应方向
const menuScrollable = ref(false);
const canScrollLeft = ref(false);
const canScrollRight = ref(false);
let menuResizeObserver: ResizeObserver | null = null;

const syncMenuScrollState = () => {
  const el = getMenuScrollEl();
  if (!el) return;
  menuScrollable.value = el.scrollWidth > el.clientWidth + 1;
  canScrollLeft.value = el.scrollLeft > 1;
  canScrollRight.value = el.scrollLeft < el.scrollWidth - el.clientWidth - 1;
};

/** 点击左右箭头按可视宽度的一半平滑滚动 */
const scrollMenu = (direction: 1 | -1) => {
  const el = getMenuScrollEl();
  if (!el) return;
  el.scrollBy({ left: direction * Math.max(el.clientWidth / 2, 120), behavior: 'smooth' });
};

// 隐藏了原生滚动条，把鼠标纵向滚轮转成横向滚动（与 tabbar 实现一致，触控板横向滑动不受影响）
const onMenuWheel = (e: WheelEvent) => {
  const el = getMenuScrollEl();
  if (!el || el.scrollWidth <= el.clientWidth) return;
  const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
  el.scrollLeft += delta;
  e.preventDefault();
};

onMounted(() => {
  const el = getMenuScrollEl();
  if (!el) return;
  el.addEventListener('scroll', syncMenuScrollState, { passive: true });
  // 容器尺寸（窗口缩放）与内容尺寸（菜单异步加载）变化都需要重新判断是否溢出
  menuResizeObserver = new ResizeObserver(syncMenuScrollState);
  menuResizeObserver.observe(el);
  const wrap = el.querySelector('.arco-menu-overflow-wrap');
  if (wrap) menuResizeObserver.observe(wrap);
  syncMenuScrollState();
});

onBeforeUnmount(() => {
  getMenuScrollEl()?.removeEventListener('scroll', syncMenuScrollState);
  menuResizeObserver?.disconnect();
});

// 菜单数据就绪后重新计算溢出状态
watch(topMenuList, async () => {
  await nextTick();
  syncMenuScrollState();
});
</script>

<style scoped lang="less">
.layout-top-menu {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;

  &__scroll-btn {
    flex-shrink: 0;
    color: var(--color-text-3);

    &:hover:not(:disabled) {
      color: rgb(var(--primary-6));
      background: var(--color-fill-2);
    }
  }

  &__menu {
    flex: 1;
    min-width: 0;
    height: 100%;
    overflow-x: auto;
    overflow-y: hidden;
    background: transparent;
    border-bottom: 0;
    // 隐藏滚动条，保留浏览器原生横向滚动（触控板滑动等），与 tabbar 实现一致
    scrollbar-width: none;
    -ms-overflow-style: none;

    &::-webkit-scrollbar {
      display: none;
    }

    :deep(.arco-menu-inner) {
      overflow-x: auto;
      overflow-y: hidden;
      scrollbar-width: none;
      -ms-overflow-style: none;

      &::-webkit-scrollbar {
        display: none;
      }
    }

    // 隐藏选中项底部下划线指示条（选中态由文字高亮表达）
    :deep(.arco-menu-selected-label) {
      display: none;
    }

    // 覆盖 Arco 横向菜单的自动溢出折叠（该版本无 auto-overflow 开关）：
    // 被折叠隐藏的菜单项恢复可见并回到正常流，超出部分随容器横向滚动
    :deep(.arco-menu-overflow-hidden-menu-item) {
      position: static !important;
      visibility: visible;
      pointer-events: auto;
    }

    // 隐藏「…」折叠子菜单及其测量镜像
    :deep(.arco-menu-overflow-sub-menu),
    :deep(.arco-menu-overflow-sub-menu-mirror) {
      display: none !important;
    }

    :deep(.arco-menu-overflow-wrap) {
      white-space: nowrap;
    }

    // 收紧一级菜单项左右间距（Arco 默认 padding 0 16px、相邻项 margin-left 12px）
    :deep(.arco-menu-item) {
      margin-left: 4px;
      padding: 0 10px;

      &:first-child {
        margin-left: 0;
      }
    }

    // 收紧图标与文字间距（Arco 默认 8px）
    :deep(.arco-menu-icon) {
      margin-right: 4px;

      .iconfont {
        font-family: iconfont !important;
        font-size: 16px;
        font-style: normal;
        line-height: 1;
        -webkit-font-smoothing: antialiased;
        // iconfont 字形在 em 框内偏上（底部留有下行空隙），下移与文字视觉居中对齐
        position: relative;
        top: 2px;
      }
    }
  }
}
</style>
