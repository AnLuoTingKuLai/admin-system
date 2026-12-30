<template>
  <!-- 翻译 -->
  <!-- 占位内容：展示当前菜单名称，后续承载翻译功能 -->
  <AdMainContent>
    <div class="textTranslationPage">翻译</div>
  </AdMainContent>
</template>

<script setup lang="ts">
/**
 * 翻译页面：练习案例下翻译的路由占位页。
 */
defineOptions({ name: 'TextTranslation' });
</script>

<style scoped lang="less">
.textTranslationPage {
  min-height: 100%;
}
</style>
