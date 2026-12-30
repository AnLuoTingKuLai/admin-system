<template>
  <!-- 统一页面主内容容器；列表页可用 #top 固定顶栏，默认插槽在下方滚动 -->
  <div class="mainContent">
    <slot name="top" />
    <div
      class="mainContent__body"
      :class="[
        { 'mainContent__body-noStyle': isNoStyle },
        bodyClass
      ]"
    >
      <slot />
    </div>
    <!-- 弹窗 / 抽屉挂载点：组件通常 teleport 到 body，不进滚动区 -->
    <slot name="extra" />
  </div>
</template>

<script setup lang="ts">

defineOptions({ name: 'AdMainContent' });

interface MainContentProps {
  /**
   * 是否去除 body 主体区域的默认样式（无内边距、无圆角、背景透明）
   * @description 开启后仅保留 flex 纵向布局与滚动能力，适用于多卡片看板等自定义样式场景
   * @default false
   */
  noStyle?: boolean;
  /**
   * 无样式别名（等同于 noStyle）
   * @default false
   */
  unstyled?: boolean;
  /**
   * 自定义 body 容器类名
   */
  bodyClass?: string;
}

const props = withDefaults(defineProps<MainContentProps>(), {
  noStyle: false,
  unstyled: false,
  bodyClass: ''
});

const isNoStyle = computed(() => Boolean(props.noStyle || props.unstyled));
</script>

<style lang="less" scoped>
.mainContent {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;

  .mainContent__body {
    display: flex;
    flex: 1;
    flex-direction: column;
    overflow-y: auto;
    padding: 12px;
    border-radius: 4px;
    background: var(--color-bg-2);

    &.mainContent__body-noStyle {
      padding: 0;
      border-radius: 0;
      background: transparent;
    }
  }
}
</style>
