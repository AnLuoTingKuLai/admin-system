<!--
  侧边栏菜单项：递归渲染目录与叶子菜单；
  叶子标题 hover 展示全称 Tooltip。
-->
<template>
  <!-- 有子菜单：使用 a-sub-menu -->
  <a-sub-menu
    v-if="item.children && item.children.length"
    :key="`sub-${item.code}`"
  >
    <template #title>
      <span class="menu-title-text">
        {{ item.title }}
      </span>
    </template>
    <template #icon>
      <!-- 目录图标：未配置时回退默认菜单图标 -->
      <i
        class="iconfont layoutSiderMenuItem__icon"
        :class="menuIcon"
      />
    </template>

    <!-- 递归渲染子菜单 -->
    <MenuItem
      v-for="child in item.children"
      :key="child.code"
      :item="child"
      @select="onSelect"
    />
  </a-sub-menu>

  <!-- 无子菜单：普通菜单项，hover 展示全称 -->
  <a-menu-item
    v-else
    :key="item.code"
    @click="onSelect(item)"
  >
    <a-tooltip
      :content="item.title"
      :disabled="item.title.length <= 5"
      position="right"
    >
      <span class="menu-title-text">
        {{ item.title }}
      </span>
    </a-tooltip>
    <template #icon>
      <!-- 叶子菜单图标：未配置时回退默认菜单图标 -->
      <i
        class="iconfont layoutSiderMenuItem__icon"
        :class="menuIcon"
      />
    </template>
  </a-menu-item>
</template>

<script setup lang="ts">
/**
 * 侧边栏菜单项：递归渲染目录与叶子；叶子标题 hover 展示全称。
 * 对外：props.item、emit('select')。
 */
import type { PermitMenu } from '@/store/modules/app/types';
import { DEFAULT_MENU_ICON } from '@/router/config';

const props = defineProps<{
  item: PermitMenu;
}>();

const emits = defineEmits<{
  select: [item: PermitMenu];
}>();

// ====== 状态 ======

// 当前节点展示图标：路由/权限树未配 icon 时用默认菜单图标，保证折叠侧栏仍有标识
const menuIcon = computed(() => props.item.icon || DEFAULT_MENU_ICON);

const onSelect = (item: PermitMenu) => {
  emits('select', item);
};
</script>

<style scoped lang="less">
.layoutSiderMenuItem__icon {
  font-size: 16px;
  line-height: 1;
}
</style>
