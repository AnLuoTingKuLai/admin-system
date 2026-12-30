<template>
  <div class="ad-title">
    <div class="ad-title__left">
      <span class="ad-title__bar" />
      <span class="ad-title__text">
        <slot>{{ title }}</slot>
      </span>
    </div>
    <div
      v-if="$slots.right"
      class="ad-title__right"
    >
      <slot name="right">
      </slot>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * ad-title 标题组件：左侧蓝色竖线 + 标题文字 + 右侧操作/扩展插槽。
 * 用于详情页、表单区域等场景的主标题。
 */
interface Props {
  title?: string;
}

withDefaults(defineProps<Props>(), {
  title: ''
});
</script>

<style scoped lang="less">
// 区块标题：规范 16 / 24 · 600
.ad-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  font-weight: 600;
  font-size: var(--ad-font-size-section-title);
  line-height: var(--ad-line-height-section-title);
  color: var(--color-text-1);

  &__left {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  &__bar {
    width: 4px;
    height: 16px;
    background: rgb(var(--primary-6));
    border-radius: 2px;
    flex-shrink: 0;
  }

  &__text {
    line-height: var(--ad-line-height-section-title);
  }

  &__right {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    font-weight: normal;
    color: var(--color-text-2);
  }
}
</style>
