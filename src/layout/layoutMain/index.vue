<template>
  <!-- 页面主容器 -->
  <div class="layout-main">
    <!-- 左侧菜单 -->
    <div class="layout-main__sider">
      <SiderMenu />
    </div>

    <!-- 右侧区域 -->
    <div class="layout-main__right">
      <!-- 顶部 header：搜索、设置与用户工具区 -->
      <Header />
      <!-- 路由快捷导航栏 -->
      <TabBar />
      <!-- 主体内容 -->
      <MainContent />
    </div>

    <!-- 全局锁屏毛玻璃遮罩 -->
    <LockScreen />
  </div>
</template>

<script setup lang="ts">
import Header from './components/header/index.vue';
import TabBar from './components/tabbar/index.vue';
import SiderMenu from './components/siderMenu/index.vue';
import LockScreen from './components/lockScreen/index.vue';
import MainContent from './components/mainContent/index.vue';
</script>

<style scoped lang="less">
.layout-main {
  display: flex;
  width: 100vw;
  height: 100vh;
  overflow: hidden;

  &__sider {
    flex-shrink: 0;
    height: 100%;
    // overflow: hidden;
    background: var(--color-bg-2);
    z-index: 100;
  }

  &__right {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
    overflow: hidden;
    gap: 4px;
    background: var(--color-fill-2);
  }

}
</style>
