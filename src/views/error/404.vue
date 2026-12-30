<template>
  <div class="page404">
    <div class="page404__bg">
      <div class="page404__glow page404__glow--1" />
      <div class="page404__glow page404__glow--2" />
      <div class="page404__particles">
        <span
          v-for="i in 20"
          :key="i"
          class="page404__particle"
          :style="particleStyle(i)"
        />
      </div>
    </div>

    <div class="page404__content">
      <div class="page404__code-block">
        <span class="page404__line-num"></span>
        <span class="page404__comment">你来到了一个不存在的页面</span>
      </div>
      <div class="page404__code-block">
        <span class="page404__line-num"></span>
        <span class="page404__keyword">throw new </span>
        <span class="page404__class">NotFoundError</span>
        <span class="page404__punc">(</span>
        <span class="page404__string">"404"</span>
        <span class="page404__punc">)</span>
      </div>

      <h1 class="page404__title">
        <span class="page404__digit">4</span>
        <div class="page404__digit-wrap">
          <span class="page404__digit page404__digit--mid">0</span>
        </div>
        <span class="page404__digit">4</span>
      </h1>

      <p class="page404__desc">页面已跑路，找不到了 👾</p>

      <div class="page404__actions">
        <a-button
          size="large"
          @click="goBack"
        >
          <template #icon><icon-arrow-left /></template>
          上一页
        </a-button>
      </div>

      <div class="page404__tags">
        <span class="page404__tag">#迷路了</span>
        <span class="page404__tag">#页面不存在</span>
        <span class="page404__tag">#404</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { IconArrowLeft } from '@arco-design/web-vue/es/icon';

const router = useRouter();
const goBack = () => router.back();

const particleStyle = (i: number) => ({
  left: `${(i * 17 + 5) % 100}%`,
  top: `${(i * 13 + 10) % 100}%`,
  animationDelay: `${(i * 0.3) % 3}s`,
  animationDuration: `${3 + (i % 4)}s`,
  width: `${2 + (i % 3)}px`,
  height: `${2 + (i % 3)}px`
});
</script>

<style scoped lang="less">
@keyframes float-up {
  0% { transform: translateY(0) scale(1); opacity: 0.5; }
  100% { transform: translateY(-100px) scale(0.3); opacity: 0; }
}

@keyframes glow-pulse {
  0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 0.5; }
  50% { transform: translate(-50%, -50%) scale(1.2); opacity: 0.8; }
}

@keyframes float-title {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-8px); }
}

@keyframes glitch {
  0%   { clip-path: inset(0 0 88% 0); transform: translate(-3px, 0); }
  12%  { clip-path: inset(9% 0 79% 0); transform: translate(3px, 0); }
  25%  { clip-path: inset(21% 0 67% 0); transform: translate(-2px, 0); }
  37%  { clip-path: inset(34% 0 54% 0); transform: translate(3px, 0); }
  50%  { clip-path: inset(47% 0 41% 0); transform: translate(-3px, 0); }
  62%  { clip-path: inset(60% 0 28% 0); transform: translate(2px, 0); }
  75%  { clip-path: inset(73% 0 15% 0); transform: translate(-2px, 0); }
  88%  { clip-path: inset(86% 0 2% 0); transform: translate(3px, 0); }
  100% { clip-path: inset(100% 0 0% 0); transform: translate(0); }
}

@keyframes fade-in-up {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes tag-in {
  from { opacity: 0; transform: scale(0.8); }
  to { opacity: 1; transform: scale(1); }
}

.page404 {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100%;
  overflow: hidden;
  font-family: 'JetBrains Mono', 'Fira Code', monospace;
  background-color: var(--color-bg-1);

  &__bg {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  &__glow {
    position: absolute;
    border-radius: 50%;

    &--1 {
      top: 25%;
      left: 40%;
      width: 400px;
      height: 400px;
      background: radial-gradient(circle, rgba(139, 92, 246, 0.1) 0%, transparent 70%);
      transform: translate(-50%, -50%);
      animation: glow-pulse 4s ease-in-out infinite;
    }

    &--2 {
      top: 70%;
      left: 65%;
      width: 250px;
      height: 250px;
      background: radial-gradient(circle, rgba(56, 189, 248, 0.1) 0%, transparent 70%);
      transform: translate(-50%, -50%);
      animation: glow-pulse 5s ease-in-out infinite reverse;
    }
  }

  &__particles {
    position: absolute;
    inset: 0;
  }

  &__particle {
    position: absolute;
    background: #a78bfa;
    border-radius: 50%;
    animation: float-up linear infinite;
    opacity: 0.3;
  }

  &__content {
    position: relative;
    z-index: 1;
    text-align: center;
    padding: 40px;
    animation: fade-in-up 0.6s ease both;
  }

  &__code-block {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    margin-bottom: 8px;
    font-size: 13px;
    animation: fade-in-up 0.5s ease both;

    &:nth-child(2) { animation-delay: 0.1s; }
  }

  &__line-num {
    color: var(--color-text-4);
    user-select: none;
    min-width: 24px;
    text-align: right;
  }

  &__comment { color: #9ca3af; }
  &__keyword { color: #8b5cf6; }
  &__class { color: #f59e0b; }
  &__punc { color: #6b7280; }
  &__string { color: #10b981; }

  &__title {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 4px;
    font-size: 140px;
    font-weight: 900;
    line-height: 1;
    margin: 28px 0 20px;
    letter-spacing: -4px;
    animation: float-title 3s ease-in-out infinite, fade-in-up 0.6s ease 0.2s both;
  }

  &__digit-wrap {
    position: relative;
    display: inline-block;
  }

  &__digit {
    background: linear-gradient(160deg, #8b5cf6 0%, #6366f1 50%, #38bdf8 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    filter: drop-shadow(0 4px 12px rgba(99, 102, 241, 0.25));

    &--mid {
      display: block;
      background: linear-gradient(160deg, #a78bfa 0%, #818cf8 50%, #60a5fa 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      filter: drop-shadow(0 4px 16px rgba(139, 92, 246, 0.3));
      animation: glitch 3s linear infinite;
    }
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
      background: rgba(139, 92, 246, 0.08);
      border: 1px solid rgba(139, 92, 246, 0.3);
      color: #7c3aed;
      transition: all 0.3s;

      &:hover {
        background: rgba(139, 92, 246, 0.15);
        border-color: #8b5cf6;
        color: #6d28d9;
        transform: translateY(-2px);
        box-shadow: 0 8px 20px rgba(139, 92, 246, 0.2);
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
    background: rgba(139, 92, 246, 0.06);
    color: #8b5cf6;
    border: 1px solid rgba(139, 92, 246, 0.2);
    font-family: -apple-system, BlinkMacSystemFont, sans-serif;
    animation: tag-in 0.4s ease both;
    cursor: default;

    &:nth-child(1) { animation-delay: 0.5s; }
    &:nth-child(2) { animation-delay: 0.6s; }
    &:nth-child(3) { animation-delay: 0.7s; }

    &:hover {
      background: rgba(139, 92, 246, 0.12);
      color: #7c3aed;
    }
  }
}
</style>
