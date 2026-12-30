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
      <i
        v-if="item?.icon"
        class="iconfont layoutSiderMenuItem__icon"
        :class="item.icon"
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
      <i
        v-if="item?.icon"
        class="iconfont layoutSiderMenuItem__icon"
        :class="item.icon"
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

defineProps<{
  item: PermitMenu;
}>();

const emits = defineEmits<{
  select: [item: PermitMenu];
}>();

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
