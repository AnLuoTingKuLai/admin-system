<template>
  <!-- 文本解析 -->
  <!-- 占位内容：展示当前菜单名称，后续承载文本解析功能 -->
  <AdMainContent>
    <div class="textParsePage">文本解析</div>
  </AdMainContent>
</template>

<script setup lang="ts">
/**
 * 文本解析页面：练习案例下文本解析的路由占位页。
 */
defineOptions({ name: 'TextParse' });
</script>

<style scoped lang="less">
.textParsePage {
  min-height: 100%;
}
</style>
