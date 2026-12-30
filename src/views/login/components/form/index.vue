<template>
  <!-- 登录页仅保留账号密码登录 -->
  <div class="login-form-container">
    <Login
      ref="loginFormRef"
      :loading="loading"
      :initial-username="userStore.userName || ''"
      @submit="onLoginSubmit"
    />
  </div>
</template>

<script lang="ts" setup>
import { useUserStore } from '@/store';
import { useCrypto } from '@/hooks/useCrypto';
import Login from './components/login.vue';

const { encrypt } = useCrypto();
const router = useRouter();
const userStore = useUserStore();

// 登录提交中，阻止重复点击
const loading = ref(false);

const loginFormRef = ref<{ submit:() => Promise<void> }>();

// 密码登录
const onLoginSubmit = async ({ username, password }: { username: string; password: string }) => {
  loading.value = true;
  try {
    await userStore.login({
      username,
      password: encrypt(password),
      clientType: 'admin'
    });
    await loginBeforeHandle();
  } finally {
    loading.value = false;
  }
};

// 登录成功后处理：触发路由守卫，由守卫统一拉取用户信息并重定向
const loginBeforeHandle = async () => {
  const { ...othersQuery } = router.currentRoute.value.query;
  await router.push({
    name: 'welcome',
    query: { ...othersQuery }
  });

  Message.success('登录成功!');
};

// 回车登录
const onKeyDown = (e: KeyboardEvent) => {
  if (e.key !== 'Enter') return;
  loginFormRef.value?.submit?.();
};

onMounted(() => {
  window.addEventListener('keydown', onKeyDown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown);
});
</script>

<style lang="less" scoped>
.login-form-container {
  width: 100%;
}
</style>
