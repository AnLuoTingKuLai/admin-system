/**
 * 页面标题栏：左侧标题 + 左/中/右三个插槽区域。
 * 标题默认取自当前路由 meta.title，可通过 title 覆盖；showTitle 控制是否展示标题。
 */
<template>
  <div class="pageHeader">
    <div class="pageHeader__left">
      <span
        v-if="showTitle"
        class="pageHeader__title"
      >{{ displayTitle }}</span>
      <slot name="header-left" />
    </div>
    <div class="pageHeader__center">
      <slot name="header-center" />
    </div>
    <div class="pageHeader__right">
      <slot name="header-right" />
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * AdPageHeader 页面标题栏：左侧标题 + 左/中/右三个插槽区域。
 * 标题默认取自当前路由 meta.title，可通过 title 覆盖；showTitle 控制是否展示标题。
 */
import type { AdPageHeaderProps } from './types';

// === Props ===

const props = withDefaults(defineProps<AdPageHeaderProps>(), {
  showTitle: true
});

// === 状态 ===

const route = useRoute();

// === 计算属性 ===

/** 当前路由匹配链路中最深层带 title 的 meta.title */
const routeTitle = computed(() => {
  const matched = [...route.matched].reverse().find((m) => Boolean(m.meta?.title));
  return matched ? String(matched.meta.title) : '';
});

/** 展示标题：外部传入优先，否则使用路由标题 */
const displayTitle = computed(() => props.title ?? routeTitle.value);
</script>

<style lang="less" scoped>
// 与 Arco 默认尺寸 a-button 高度保持一致，避免有/无右侧按钮时标题区高度不一致
@page-header-row-height: 32px;

.pageHeader {
  display: flex;
  align-items: center;
  min-height: @page-header-row-height;
  margin-bottom: 16px;
}

.pageHeader__left {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 12px;
  min-height: @page-header-row-height;
}

// 业务页标题：规范 20 / 28 · 600（与 --ad-font-size-page-title 对齐）
.pageHeader__title {
  font-size: var(--ad-font-size-page-title);
  font-weight: 600;
  line-height: var(--ad-line-height-page-title);
  color: var(--color-text-1);
}

.pageHeader__center {
  display: flex;
  flex: 1;
  justify-content: center;
  align-items: center;
  min-width: 0;
  min-height: @page-header-row-height;
}

.pageHeader__right {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 8px;
  min-height: @page-header-row-height;
}
</style>
