<template>
  <!-- 欢迎页 -->
  <div class="welcome">
    <!-- 背景层：光晕渐变 + 漂浮粒子，pointer-events 禁用避免遮挡交互 -->
    <div class="welcome__bg">
      <div class="welcome__glow welcome__glow-1" />
      <div class="welcome__glow welcome__glow-2" />
      <div class="welcome__glow welcome__glow-3" />
      <div class="welcome__particles">
        <span
          v-for="i in 20"
          :key="i"
          class="welcome__particle"
          :style="particleStyle(i)"
        />
      </div>
    </div>

    <!-- 主内容：代码风格问候语、状态徽章、标题与标签 -->
    <div class="welcome__content">
      <!-- 伪代码行：模拟终端注释风格的欢迎提示 -->
      <div class="welcome__code-block">
        <span class="welcome__line-num"></span>
        <span class="welcome__comment"> 身份验证成功，欢迎回来</span>
      </div>
      <div class="welcome__badge">SYSTEM READY</div>

      <h1 class="welcome__title">
        <span class="welcome__title-line">您好，欢迎使用本系统</span>
      </h1>

      <p class="welcome__desc">一切就绪，开始你的工作吧 🚀</p>

      <!-- 状态标签：入场动画按 nth-child 依次延迟 -->
      <div class="welcome__tags">
        <span class="welcome__tag">#已就绪</span>
        <span class="welcome__tag">#欢迎使用</span>
        <span class="welcome__tag">#开始工作</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * 欢迎页：用户登录后进入系统的默认落地页，纯静态展示无 API 与路由跳转。
 */

// ====== 工具函数 ======

/**
 * 根据粒子序号生成内联样式，使 20 个粒子在位置、尺寸与动画节奏上错开。
 * @param i - 粒子序号（1～20），用于伪随机分布避免重叠
 * @returns 粒子的 left、top、animationDelay、animationDuration、width、height
 */
const particleStyle = (i: number) => ({
  // 水平位置：按序号步进取模，铺满视口宽度
  left: `${(i * 17 + 5) % 100}%`,
  // 垂直起始位置：与水平错开质数步进，避免行列对齐
  top: `${(i * 13 + 10) % 100}%`,
  // 动画延迟：错开启动时刻，形成连续漂浮感
  animationDelay: `${(i * 0.3) % 3}s`,
  // 动画时长：3～6s 变化，避免同步上下浮动
  animationDuration: `${3 + (i % 4)}s`,
  // 粒子尺寸：2～4px，小差异增加层次感
  width: `${2 + (i % 3)}px`,
  height: `${2 + (i % 3)}px`
});
</script>

<style scoped lang="less">
@keyframes float-up {
  0% {
    opacity: 0.5;
    transform: translateY(0) scale(1);
  }

  100% {
    opacity: 0;
    transform: translateY(-100px) scale(0.3);
  }
}

@keyframes glow-pulse {
  0%,
  100% {
    opacity: 0.5;
    transform: translate(-50%, -50%) scale(1);
  }

  50% {
    opacity: 0.8;
    transform: translate(-50%, -50%) scale(1.2);
  }
}

@keyframes float-title {
  0%,
  100% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(-6px);
  }
}

@keyframes fade-in-up {
  from {
    opacity: 0;
    transform: translateY(20px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes tag-in {
  from {
    opacity: 0;
    transform: scale(0.8);
  }

  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes badge-in {
  from {
    opacity: 0;
    transform: scale(0.7) translateY(-10px);
  }

  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

@keyframes badge-pulse {
  0%,
  100% {
    box-shadow: 0 0 0 0 rgba(139, 92, 246, 0.3);
  }

  50% {
    box-shadow: 0 0 0 6px rgba(139, 92, 246, 0);
  }
}

.welcome {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100%;
  overflow: hidden;
  font-family: 'JetBrains Mono', 'Fira Code', monospace;
  background-color: var(--color-bg-1);

  .welcome__bg {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  .welcome__glow {
    position: absolute;
    border-radius: 50%;

    &.welcome__glow-1 {
      top: 20%;
      left: 35%;
      width: 500px;
      height: 500px;
      background: radial-gradient(circle, rgba(139, 92, 246, 0.1) 0%, transparent 70%);
      transform: translate(-50%, -50%);
      animation: glow-pulse 4s ease-in-out infinite;
    }

    &.welcome__glow-2 {
      top: 75%;
      left: 70%;
      width: 300px;
      height: 300px;
      background: radial-gradient(circle, rgba(56, 189, 248, 0.1) 0%, transparent 70%);
      transform: translate(-50%, -50%);
      animation: glow-pulse 5s ease-in-out infinite reverse;
    }

    &.welcome__glow-3 {
      top: 60%;
      left: 20%;
      width: 200px;
      height: 200px;
      background: radial-gradient(circle, rgba(16, 185, 129, 0.08) 0%, transparent 70%);
      transform: translate(-50%, -50%);
      animation: glow-pulse 6s ease-in-out infinite;
    }
  }

  .welcome__particles {
    position: absolute;
    inset: 0;
  }

  .welcome__particle {
    position: absolute;
    background: #a78bfa;
    border-radius: 50%;
    animation: float-up linear infinite;
    opacity: 0.3;
  }

  .welcome__content {
    position: relative;
    z-index: 1;
    text-align: center;
    padding: 40px;
  }

  .welcome__code-block {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    margin-bottom: 8px;
    font-size: 13px;
    animation: fade-in-up 0.5s ease both;

    &:nth-child(1) {
      animation-delay: 0s;
    }

    &:nth-child(2) {
      animation-delay: 0.15s;
    }

    &:nth-child(3) {
      animation-delay: 0.3s;
    }
  }

  .welcome__line-num {
    color: var(--color-text-4);
    user-select: none;
    min-width: 24px;
    text-align: right;
  }

  .welcome__comment {
    color: #9ca3af;
  }

  .welcome__badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin: 24px 0 16px;
    padding: 4px 14px;
    border-radius: 20px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 2px;
    color: #8b5cf6;
    background: rgba(139, 92, 246, 0.08);
    border: 1px solid rgba(139, 92, 246, 0.25);
    animation: badge-in 0.5s ease 0.4s both, badge-pulse 2s ease-in-out 1s infinite;

    &::before {
      content: '';
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #10b981;
      box-shadow: 0 0 6px #10b981;
    }
  }

  .welcome__title {
    display: flex;
    align-items: center;
    gap: 4px;
    margin: 0 0 20px;
    animation: float-title 3s ease-in-out infinite, fade-in-up 0.6s ease 0.5s both;

    .welcome__title-line {
      font-size: 24px;
      font-weight: 900;
      line-height: 1.1;
      letter-spacing: -1px;
      background: linear-gradient(160deg, #8b5cf6 0%, #6366f1 50%, #38bdf8 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      filter: drop-shadow(0 4px 12px rgba(99, 102, 241, 0.2));
    }
  }

  .welcome__desc {
    font-size: 15px;
    color: var(--color-text-3);
    margin-bottom: 36px;
    font-family: -apple-system, BlinkMacSystemFont, sans-serif;
    animation: fade-in-up 0.6s ease 0.6s both;
  }

  .welcome__tags {
    display: flex;
    gap: 8px;
    justify-content: center;
    flex-wrap: wrap;
  }

  .welcome__tag {
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 12px;
    background: rgba(139, 92, 246, 0.06);
    color: #8b5cf6;
    border: 1px solid rgba(139, 92, 246, 0.2);
    font-family: -apple-system, BlinkMacSystemFont, sans-serif;
    animation: tag-in 0.4s ease both;
    cursor: default;

    &:nth-child(1) {
      animation-delay: 0.8s;
    }

    &:nth-child(2) {
      animation-delay: 0.9s;
    }

    &:nth-child(3) {
      animation-delay: 1s;
    }

    &:hover {
      background: rgba(139, 92, 246, 0.12);
      color: #7c3aed;
    }
  }
}
</style>
