<template>
  <!--
    空容器：仅作为不需要侧边栏和顶栏的空白页面视口。
    业务页面的 keep-alive 缓存与滚动位置记忆已统一由 mainContent 视口全局管理。
  -->
  <router-view />
</template>

<script setup lang="ts">
defineOptions({ name: 'LayoutEmpty' });
</script>
