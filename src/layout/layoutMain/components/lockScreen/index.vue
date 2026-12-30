<template>
  <transition name="fade">
    <div
      v-if="lockStore.isLocked"
      class="lock-screen"
    >
      <!-- 背景层与光晕效果 -->
      <div class="lock-screen__bg-glow" />

      <!-- 主体内容卡片 -->
      <div class="lock-screen__content">
        <!-- 实时走动的数字时钟 -->
        <div class="lock-screen__time">{{ currentTime }}</div>
        <div class="lock-screen__date">{{ currentDate }}</div>
        <!-- 解锁区域 -->
        <div
          class="lock-screen__unlock-box"
          :class="{ 'lock-screen__unlock-box--error': isErrorShake }"
        >
          <a-input-password
            v-if="hasPassword"
            ref="passwordInputRef"
            v-model="inputPassword"
            placeholder="请输入解锁密码"
            size="large"
            class="lock-screen__input"
            allow-clear
            @press-enter="handleUnlock"
          >
            <template #prefix>
              <icon-lock />
            </template>
          </a-input-password>

          <a-button
            type="primary"
            size="large"
            class="lock-screen__unlock-btn"
            :loading="unlocking"
            @click="handleUnlock"
          >
            {{ hasPassword ? '解锁' : '一键解锁' }}
          </a-button>
        </div>

        <!-- 退出登录备用入口 -->
        <div class="lock-screen__footer-actions">
          <a-button
            type="text"
            size="small"
            class="lock-screen__logout-btn"
            @click="handleLogout"
          >
            <template #icon>
              <icon-export />
            </template>
            返回登录页
          </a-button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
import dayjs from 'dayjs';
import { IconLock, IconExport } from '@arco-design/web-vue/es/icon';
import { useLockStore, useUserStore } from '@/store';

const router = useRouter();
const lockStore = useLockStore();
const userStore = useUserStore();

const currentTime = ref('');
const currentDate = ref('');
const inputPassword = ref('');
const isErrorShake = ref(false);
const unlocking = ref(false);
const passwordInputRef = ref();

let clockTimer: number | undefined;

const hasPassword = computed(() => Boolean(lockStore.lockPassword));
const updateClock = () => {
  const now = dayjs();
  currentTime.value = now.format('HH:mm:ss');
  const weekDays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
  currentDate.value = `${now.format('YYYY年MM月DD日')} ${weekDays[now.day()]}`;
};

const handleUnlock = () => {
  unlocking.value = true;
  const success = lockStore.unlock(inputPassword.value);

  if (success) {
    Message.success('屏幕已解锁');
    inputPassword.value = '';
    isErrorShake.value = false;
  } else {
    Message.error('解锁密码错误，请重新输入');
    isErrorShake.value = true;
    setTimeout(() => {
      isErrorShake.value = false;
    }, 600);
  }
  unlocking.value = false;
};

const handleLogout = async () => {
  Modal.confirm({
    title: '确认退出',
    content: '退出登录后将返回登录页，未保存的页面草稿可能会丢失，确认退出吗？',
    onOk: async () => {
      lockStore.resetLock();
      await userStore.logout();
      router.push({ name: 'login' });
    }
  });
};

watch(
  () => lockStore.isLocked,
  (locked) => {
    if (locked) {
      updateClock();
      clearInterval(clockTimer);
      clockTimer = window.setInterval(updateClock, 1000);
      nextTick(() => {
        passwordInputRef.value?.focus();
      });
    } else {
      clearInterval(clockTimer);
    }
  },
  { immediate: true }
);

onUnmounted(() => {
  clearInterval(clockTimer);
});
</script>

<style scoped lang="less">
.lock-screen {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--color-bg-1);
  background-image: radial-gradient(var(--color-fill-2) 1px, transparent 1px);
  background-size: 24px 24px;
  backdrop-filter: blur(28px);
  user-select: none;

  &__bg-glow {
    position: absolute;
    width: 480px;
    height: 480px;
    background: radial-gradient(circle, var(--color-primary-light-1, rgba(22, 93, 255, 0.12)) 0%, transparent 70%);
    filter: blur(40px);
    pointer-events: none;
  }

  &__content {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    max-width: 420px;
    padding: 32px 24px;
    text-align: center;
  }

  &__time {
    font-size: 64px;
    font-weight: 700;
    line-height: 1.1;
    color: var(--color-text-1);
    letter-spacing: 2px;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  }

  &__date {
    margin-top: 10px;
    font-size: 16px;
    color: var(--color-text-3);
  }

  &__unlock-box {
    display: flex;
    flex-direction: column;
    gap: 12px;
    width: 280px;
    margin-top: 28px;
    transition: transform 0.2s ease;

    &--error {
      animation: shake 0.5s ease-in-out;
    }
  }

  &__input {
    border-radius: 8px;
  }

  &__unlock-btn {
    border-radius: 8px;
  }

  &__footer-actions {
    margin-top: 28px;
  }

  &__logout-btn {
    color: var(--color-text-3);

    &:hover {
      color: var(--color-danger-light-4, #f53f3f);
    }
  }
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  20%, 60% { transform: translateX(-8px); }
  40%, 80% { transform: translateX(8px); }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: scale(1.02);
}
</style>
