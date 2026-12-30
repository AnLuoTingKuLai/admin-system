<template>
  <div class="page403">
    <div class="page403__bg">
      <div class="page403__glow page403__glow--1" />
      <div class="page403__glow page403__glow--2" />
      <div class="page403__shield-bg">
        <span
          v-for="i in 6"
          :key="i"
          class="page403__ring"
          :style="ringStyle(i)"
        />
      </div>
    </div>

    <div class="page403__content">
      <div class="page403__lock">
        <icon-lock class="page403__lock-icon" />
      </div>

      <div class="page403__code-block">
        <span class="page403__line-num"></span>
        <span class="page403__comment"> 你没有权限访问此页面</span>
      </div>
      <div class="page403__code-block">
        <span class="page403__line-num"></span>
        <span class="page403__keyword">throw new </span>
        <span class="page403__class">ForbiddenError</span>
        <span class="page403__punc">(</span>
        <span class="page403__string">"403"</span>
        <span class="page403__punc">)</span>
      </div>

      <h1 class="page403__title">403</h1>

      <p class="page403__desc">权限不足，禁止访问 🔐</p>

      <div class="page403__actions">
        <a-button
          size="large"
          @click="goBack"
        >
          <template #icon><icon-arrow-left /></template>
          上一页
        </a-button>
      </div>

      <div class="page403__tags">
        <span class="page403__tag">#无权限</span>
        <span class="page403__tag">#禁止访问</span>
        <span class="page403__tag">#403</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { IconArrowLeft, IconLock } from '@arco-design/web-vue/es/icon';

const router = useRouter();
const goBack = () => router.back();

const ringStyle = (i: number) => ({
  width: `${80 + i * 60}px`,
  height: `${80 + i * 60}px`,
  animationDelay: `${i * 0.4}s`,
  opacity: `${0.5 - i * 0.07}`
});
</script>

<style scoped lang="less">
@keyframes ripple {
  0% { transform: translate(-50%, -50%) scale(0.8); opacity: 0.6; }
  100% { transform: translate(-50%, -50%) scale(2.5); opacity: 0; }
}

@keyframes lock-shake {
  0%, 100% { transform: rotate(0deg) scale(1); }
  10% { transform: rotate(-8deg) scale(1.05); }
  20% { transform: rotate(8deg) scale(1.05); }
  30% { transform: rotate(-6deg); }
  40% { transform: rotate(6deg); }
  50% { transform: rotate(0deg); }
}

@keyframes lock-bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
}

@keyframes title-flicker {
  0%, 95%, 100% { opacity: 1; }
  96% { opacity: 0.4; }
  97% { opacity: 1; }
  98% { opacity: 0.2; }
  99% { opacity: 1; }
}

@keyframes glow-pulse {
  0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 0.4; }
  50% { transform: translate(-50%, -50%) scale(1.15); opacity: 0.7; }
}

@keyframes fade-in-up {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes tag-in {
  from { opacity: 0; transform: scale(0.8); }
  to { opacity: 1; transform: scale(1); }
}

.page403 {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100%;
  background: var(--color-bg-1);
  overflow: hidden;
  font-family: 'JetBrains Mono', 'Fira Code', monospace;

  &__bg {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  &__glow {
    position: absolute;
    border-radius: 50%;

    &--1 {
      top: 40%;
      left: 50%;
      width: 360px;
      height: 360px;
      background: radial-gradient(circle, rgba(239, 68, 68, 0.1) 0%, transparent 70%);
      transform: translate(-50%, -50%);
      animation: glow-pulse 3s ease-in-out infinite;
    }

    &--2 {
      top: 65%;
      left: 60%;
      width: 200px;
      height: 200px;
      background: radial-gradient(circle, rgba(251, 146, 60, 0.08) 0%, transparent 70%);
      transform: translate(-50%, -50%);
      animation: glow-pulse 4s ease-in-out infinite reverse;
    }
  }

  &__shield-bg {
    position: absolute;
    top: 38%;
    left: 50%;
  }

  &__ring {
    position: absolute;
    border-radius: 50%;
    border: 1.5px solid rgba(239, 68, 68, 0.15);
    transform: translate(-50%, -50%);
    animation: ripple 3.5s ease-out infinite;
  }

  &__content {
    position: relative;
    z-index: 1;
    text-align: center;
    padding: 40px;
    animation: fade-in-up 0.6s ease both;
  }

  &__lock {
    margin-bottom: 16px;
    animation: lock-bounce 2.5s ease-in-out infinite;

    &:hover {
      animation: lock-shake 0.6s ease;
    }
  }

  &__lock-icon {
    font-size: 48px;
    color: #ef4444;
    filter: drop-shadow(0 4px 12px rgba(239, 68, 68, 0.3));
  }

  &__code-block {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    margin-bottom: 8px;
    font-size: 13px;
    animation: fade-in-up 0.5s ease both;

    &:nth-child(3) { animation-delay: 0.1s; }
  }

  &__line-num {
    color: var(--color-text-4);
    user-select: none;
    min-width: 24px;
    text-align: right;
  }

  &__comment { color: #9ca3af; }
  &__keyword { color: #ef4444; }
  &__class { color: #f59e0b; }
  &__punc { color: #6b7280; }
  &__string { color: #f97316; }

  &__title {
    font-size: 140px;
    font-weight: 900;
    line-height: 1;
    margin: 20px 0 16px;
    letter-spacing: -4px;
    background: linear-gradient(160deg, #ef4444 0%, #f97316 50%, #fbbf24 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    filter: drop-shadow(0 4px 12px rgba(239, 68, 68, 0.2));
    animation: title-flicker 6s ease-in-out infinite, fade-in-up 0.6s ease 0.2s both;
  }

  &__desc {
    font-size: 15px;
    color: var(--color-text-3);
    margin-bottom: 36px;
    font-family: -apple-system, BlinkMacSystemFont, sans-serif;
    animation: fade-in-up 0.6s ease 0.3s both;
  }

  &__actions {
    display: flex;
    justify-content: center;
    margin-bottom: 32px;
    animation: fade-in-up 0.6s ease 0.4s both;

    :deep(.arco-btn) {
      background: rgba(239, 68, 68, 0.06);
      border: 1px solid rgba(239, 68, 68, 0.25);
      color: #dc2626;
      transition: all 0.3s;

      &:hover {
        background: rgba(239, 68, 68, 0.12);
        border-color: #ef4444;
        color: #b91c1c;
        transform: translateY(-2px);
        box-shadow: 0 8px 20px rgba(239, 68, 68, 0.15);
      }
    }
  }

  &__tags {
    display: flex;
    gap: 8px;
    justify-content: center;
    flex-wrap: wrap;
  }

  &__tag {
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 12px;
    background: rgba(239, 68, 68, 0.06);
    color: #ef4444;
    border: 1px solid rgba(239, 68, 68, 0.18);
    font-family: -apple-system, BlinkMacSystemFont, sans-serif;
    animation: tag-in 0.4s ease both;
    cursor: default;

    &:nth-child(1) { animation-delay: 0.5s; }
    &:nth-child(2) { animation-delay: 0.6s; }
    &:nth-child(3) { animation-delay: 0.7s; }

    &:hover {
      background: rgba(239, 68, 68, 0.12);
      color: #dc2626;
    }
  }
}
</style>
