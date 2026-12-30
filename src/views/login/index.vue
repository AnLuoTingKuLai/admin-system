<template>
  <!-- 登录 -->
  <div class="login-page">
    <div class="login-content">
      <LoginBanner class="login-banner-area" />
      <div class="login-form-panel">
        <LoginForm />
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import LoginForm from './components/form/index.vue';
import LoginBanner from './components/banner/index.vue';
</script>

<style lang="less" scoped>
.login-page {
  position: relative;
  width: 100vw;
  height: 100vh;
  min-height: 600px;
  overflow: hidden;
  /* 浅色插画背景：完整露出左侧角色，右侧留给登录卡片；底色与画面同色 */
  background: #EDE6DF url('@/assets/images/bg.jpg') no-repeat left center / contain;
}

.login-content {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  height: 100%;
}

.login-banner-area {
  flex: 1;
  align-self: stretch;
  min-width: 0;
}

.login-form-panel {
  // width: 440px;
  background: var(--color-bg-2);
  box-shadow: 0px 5px 35px 0px rgba(30,96,172,0.1);
  border-radius: 16px;
  flex-shrink: 0;
  margin-right: 12vw;
  padding: 55px 40px 80px;
  // box-sizing: border-box;
  max-height: calc(100vh - 48px);
  overflow-y: auto;
}

/* 中等屏幕：缩小卡片右边距与内边距 */
@media (max-width: 1400px) {
  .login-form-panel {
    margin-right: 8vw;
  }
}

@media (max-width: 1100px) {
  .login-form-panel {
    // width: 400px;
    margin-right: 5vw;
    padding: 36px 32px;
  }
}

/* 小屏（移动端）：隐藏左侧品牌区，只展示登录表单卡片并居中 */
@media (max-width: 900px) {
  .login-banner-area {
    display: none;
  }

  .login-content {
    justify-content: center;
  }

  .login-form-panel {
    // width: 420px;
    // max-width: calc(100% - 48px);
    margin-right: 0;
  }
}

@media (max-width: 480px) {
  .login-page {
    min-height: 100vh;
  }

  .login-form-panel {
    // max-width: calc(100% - 32px);
    padding: 28px 20px;
  }
}
</style>
