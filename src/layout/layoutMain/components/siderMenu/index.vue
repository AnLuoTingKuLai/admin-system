<template>
  <div
    class="layout-sider-menu"
    :style="rootStyle"
  >
    <div
      ref="panelRef"
      class="layout-sider-menu__panel"
      :class="{
        'is-expanded': !collapsed,
        'is-float': siderMenuFloat
      }"
      :style="panelStyle"
    >
      <div class="sider-content">
        <!-- 顶部 logo：点击折叠侧栏；展开时完整展示，折叠时裁成方形图标 -->
        <div
          class="sider-logo"
          :class="{ 'sider-logo-collapsed': collapsed }"
          @click="toggleCollapsed"
        >
          <img
            class="sider-logo__img"
            :src="logoUrl"
            alt="案例展示平台"
          >
        </div>
        <a-menu
          v-model:collapsed="collapsed"
          v-model:open-keys="openKeys"
          :style="menuStyle"
          :selected-keys="selectedKey ? [selectedKey] : []"
          accordion
        >
          <MenuItem
            v-for="item in menuList"
            :key="item.code"
            :item="item"
            @select="onClickMenuItem"
          />
        </a-menu>
      </div>
      <!-- 折叠/展开按钮 -->
      <div
        class="sider-collapse-btn"
        @click="toggleCollapsed"
      >
        <icon-left v-if="!collapsed" />
        <icon-right v-else />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { PermitMenu } from '@/store/modules/app/types';
import { IconLeft, IconRight } from '@arco-design/web-vue/es/icon';
import logoUrl from '@/assets/images/logo.png';
import { useAppStore, useSettingStore } from '@/store';
import MenuItem from './MenuItem.vue';

const appStore = useAppStore();
const settingStore = useSettingStore();
const router = useRouter();

const panelRef = ref<HTMLElement>();
const openKeys = ref<string[]>([]);
const collapsedMenuWidth = 56;
const expandedMenuWidth = 220;
const siderMenuFloat = computed(() => settingStore.siderMenuFloat);
// 折叠态只由用户操作驱动（logo/折叠按钮点击、悬浮模式点击外部），与悬浮开关解耦
const collapsed = ref(false);

const rootStyle = computed(() => ({
  width: `${collapsed.value || siderMenuFloat.value ? collapsedMenuWidth : expandedMenuWidth}px`
}));

const panelStyle = computed(() => ({
  width: `${collapsed.value ? collapsedMenuWidth : expandedMenuWidth}px`
}));

const menuStyle = computed(() => ({
  width: '100%',
  height: 'calc(100vh - 96px)'
}));

const selectedKey = computed(() => {
  return appStore.currentMenuKey;
});

// 菜单数据源：一级及以下全部放在侧栏，不再拆到顶栏
const menuList = computed(() => appStore.serverMenuList || []);

// 当前选中菜单变化或菜单数据就绪时，自动展开其所有父级菜单
watch(
  [selectedKey, menuList],
  ([key, list]) => {
    if (key && list.length) {
      openKeys.value = findParentKeys(list, key);
    }
  },
  { immediate: true }
);

// 查找选中节点在菜单树中的所有父级 sub-menu key
// MenuItem 中 a-sub-menu 的 key 为 `sub-${item.code}`，openKeys 需与其保持一致
function findParentKeys (tree: PermitMenu[], code: string): string[] {
  const parents: string[] = [];
  const find = (nodes: PermitMenu[], target: string): boolean => {
    for (const node of nodes) {
      if (node.code === target) return true;
      if (node.children?.length) {
        if (find(node.children, target)) {
          parents.unshift(`sub-${node.code}`);
          return true;
        }
      }
    }
    return false;
  };
  find(tree, code);
  return parents;
}

const toggleCollapsed = () => {
  collapsed.value = !collapsed.value;
};

const handleOutsidePointerDown = (event: PointerEvent) => {
  if (!siderMenuFloat.value) return;
  if (collapsed.value) return;
  const target = event.target;
  if (!(target instanceof Node)) return;
  if (panelRef.value?.contains(target)) return;
  collapsed.value = true;
};

const onClickMenuItem = (item: PermitMenu) => {
  // currentMenuKey 与 tab 栏由路由守卫在导航后统一同步，这里只负责跳转
  router.push({ name: item.code });
};

// 开启悬浮模式时菜单收成图标栏浮在内容上方；关闭后保持用户当前的折叠状态
watch(
  siderMenuFloat,
  (val) => {
    if (val) collapsed.value = true;
  },
  { immediate: true }
);

onMounted(() => {
  document.addEventListener('pointerdown', handleOutsidePointerDown);
});

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', handleOutsidePointerDown);
});
</script>

<style scoped lang="less">
.layout-sider-menu {
  position: relative;
  z-index: 1000;
  width: 56px;
  height: 100%;
  transition: width 0.18s ease;

  &__panel {
    position: relative;
    z-index: 1000;
    display: flex;
    flex-direction: column;
    height: 100%;
    background: var(--color-bg-2);
    border-right: 1px solid var(--color-neutral-3);
    transition: width 0.18s ease, box-shadow 0.18s ease;

    &.is-float {
      position: fixed;
      top: 0;
      left: 0;
      height: 100vh;
    }

    &.is-expanded.is-float {
      box-shadow: 8px 0 20px rgb(0 0 0 / 8%);
    }
  }

  .sider-logo {
    flex-shrink: 0;
    height: 48px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding: 0 16px;
    border-bottom: 1px solid var(--color-neutral-3);
    cursor: pointer;
    user-select: none;

    &:hover {
      background: var(--color-fill-2);
    }

    .sider-logo__img {
      width: auto;
      max-width: 100%;
      height: 36px;
      object-fit: contain;
      flex-shrink: 0;
    }

    &.sider-logo-collapsed {
      padding: 0 8px;

      .sider-logo__img {
        width: 32px;
        height: 32px;
        object-fit: cover;
        object-position: center 28%;
      }
    }
  }

  .sider-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-height: 0;
    overflow: hidden;
  }

  .sider-collapse-btn {
    position: absolute;
    right: -12px;
    bottom: 12px;
    z-index: 1001;
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: var(--color-bg-2);
    border: 1px solid var(--color-neutral-3);
    box-shadow: 0 2px 8px rgb(0 0 0 / 12%);
    cursor: pointer;
    color: var(--color-text-2);
    font-size: 12px;
    transition: color 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;

    &:hover {
      color: rgb(var(--primary-6));
      background: var(--color-fill-2);
      box-shadow: 0 2px 10px rgb(0 0 0 / 16%);
    }
  }

  :deep(.arco-menu) {
    border-right: 0;
  }

  :deep(.arco-menu-inner) {
    overflow-x: hidden;
  }

  :deep(.arco-menu-title),
  :deep(.arco-menu-inline-header) {
    min-width: 0;
  }

  :deep(.menu-title-text) {
    display: block;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  // Arco 菜单图标槽会覆盖 font-family，需强制使用 iconfont
  :deep(.arco-menu-icon) {
    .iconfont {
      font-family: iconfont !important;
      font-size: 16px;
      font-style: normal;
      line-height: 1;
      -webkit-font-smoothing: antialiased;
    }
  }
}
</style>
