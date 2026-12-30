<template>
  <!-- 左侧文案：仅保留「案例演示」 -->
  <div class="login-banner">
    <div class="banner-text">案例演示</div>
  </div>
</template>

<style lang="less" scoped>
.login-banner {
  position: relative;
  width: 100%;
  height: 100%;
  padding: clamp(36px, 5.6vh, 61px) 0 0 clamp(32px, 3.8vw, 73px);
  box-sizing: border-box;
  overflow: hidden;
}

/* 浅色背景上用深色标题，保证可读 */
.banner-text {
  margin-top: clamp(48px, 8.7vh, 94px);
  margin-left: clamp(40px, 9vw, 173px);
  color: #1e2b4d;
  font-size: 48px;
  font-weight: 700;
  line-height: 1.4;
}

@media (max-width: 1400px) {
  .banner-text {
    font-size: 36px;
  }
}

@media (max-height: 950px) {
  .banner-text {
    margin-top: 40px;
    font-size: 36px;
  }
}

@media (max-width: 1100px) {
  .login-banner {
    padding-top: 36px;
  }

  .banner-text {
    margin-top: 9vh;
    font-size: 28px;
  }
}
</style>
