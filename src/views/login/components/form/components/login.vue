<template>
  <div
    ref="formWrapperRef"
    class="login-form-wrapper"
  >
    <!-- 标题 -->
    <div class="form-header">
      <h2 class="form-title">欢迎登录</h2>
    </div>

    <a-form
      ref="loginFormRef"
      :model="formData"
      :rules="formRules"
      class="login-form"
      layout="vertical"
      @submit="handleSubmit"
    >
      <a-form-item
        field="username"
        hide-label
      >
        <a-input
          v-model="formData.username"
          placeholder="请输入账号"
          size="large"
          allow-clear
        >
          <template #prefix>
            <icon-user />
          </template>
        </a-input>
      </a-form-item>

      <a-form-item
        field="password"
        hide-label
      >
        <a-input-password
          v-model="formData.password"
          placeholder="请输入密码"
          size="large"
          allow-clear
          :max-length="20"
        >
          <template #prefix>
            <icon-lock />
          </template>
        </a-input-password>
      </a-form-item>

      <!-- 登录按钮：校验未通过时不可点击（#A5C0F4） -->
      <a-button
        type="primary"
        size="large"
        class="login-btn"
        long
        :loading="loading"
        :disabled="submitDisabled"
        html-type="submit"
      >
        登 录
      </a-button>
    </a-form>
  </div>
</template>

<script lang="ts" setup>
import type { FieldRule, FormInstance } from '@arco-design/web-vue';
import { IconUser, IconLock } from '@arco-design/web-vue/es/icon';
import { validateUsernameRule, validatePasswordRule } from '@/utils/validateRule';

interface LoginFormProps {
  loading?: boolean;
  initialUsername?: string;
}

interface LoginFormEmits {
  (e: 'submit', payload: { username: string; password: string }): void;
}

const props = withDefaults(defineProps<LoginFormProps>(), {
  loading: false,
  initialUsername: ''
});

const emit = defineEmits<LoginFormEmits>();

const formRules: Record<string, FieldRule | FieldRule[]> = {
  username: [
    { required: true, message: '请输入账号', validateTrigger: ['change', 'blur'] },
    { validator: validateUsernameRule, validateTrigger: ['change', 'blur'] }
  ],
  password: [
    { required: true, message: '请输入密码', validateTrigger: ['change', 'blur'] },
    { validator: validatePasswordRule, validateTrigger: ['change', 'blur'] }
  ]
};

const loginFormRef = ref<FormInstance>();
const formWrapperRef = ref<HTMLElement>();
const formData = ref({
  username: props.initialUsername,
  password: ''
});

/** 浏览器自动回填不触发 v-model：挂载后读取输入框 DOM 实际值同步到表单，避免登录按钮一直置灰 */
const syncAutofillValues = () => {
  const root = formWrapperRef.value;
  if (!root) return;
  const usernameInput = root.querySelector<HTMLInputElement>('input:not([type="password"])');
  const passwordInput = root.querySelector<HTMLInputElement>('input[type="password"]');
  if (usernameInput?.value && !formData.value.username) {
    formData.value.username = usernameInput.value;
  }
  if (passwordInput?.value && !formData.value.password) {
    formData.value.password = passwordInput.value;
  }
};

onMounted(() => {
  // 浏览器回填发生在首屏渲染完成后，延迟读取一次
  setTimeout(syncAutofillValues, 300);
});

watch(
  () => props.initialUsername,
  (val) => {
    formData.value.username = val;
  },
  { immediate: true }
);

const submit = async () => {
  const errors = await loginFormRef.value?.validate();
  if (errors) return;
  emit('submit', {
    username: formData.value.username,
    password: formData.value.password
  });
};

/** 静默复用校验规则：不同步表单错误提示，仅判断当前值能否通过 */
const passRule = (ruleFn: (value: string, callback: (error?: string) => void) => void, value: string) => {
  let passed = true;
  ruleFn(value, (error) => {
    if (error) passed = false;
  });
  return passed;
};

/** 表单值实时通过全部校验才可点击登录 */
const canSubmit = computed(() => (
  passRule(validateUsernameRule, formData.value.username) &&
  passRule(validatePasswordRule, formData.value.password)
));

/** 是否有用户输入：浏览器自动回填不触发 v-model，未输入时保持按钮高亮，避免回填场景按钮误置灰 */
const touched = ref(false);
watch(formData, () => { touched.value = true; }, { deep: true });

/** 仅在有输入且校验不通过时置灰，默认高亮 */
const submitDisabled = computed(() => touched.value && !canSubmit.value);

const handleSubmit = () => {
  submit();
};

defineExpose({
  submit
});
</script>

<style lang="less" scoped>
.login-form-wrapper {
  width: 440px;
  margin: 0 auto;
}

.form-header {
  margin-bottom: 28px;
  text-align: center;
}

.form-title {
  color: var(--color-text-1);
  font-size: 34px;
  font-weight: 600;
  margin: 0 0 40px 0;
}

.login-form {
  :deep(.arco-input-wrapper),
  :deep(.arco-input-password) {
    height: 56px;
    background-color: var(--color-bg-3);
    border: 1px solid var(--color-neutral-3);

    &:hover {
      background-color: var(--color-bg-3);
      border-color: rgb(var(--primary-5));
    }

    &.arco-input-focus {
      background-color: var(--color-bg-3);
      border-color: rgb(var(--primary-6));
    }
  }

  /* 浏览器自动回填默认浅蓝底，覆盖为与输入框一致的底色（亮色白/暗色深灰），回填与手动输入视觉统一 */
  :deep(input:-webkit-autofill),
  :deep(input:-webkit-autofill:hover),
  :deep(input:-webkit-autofill:focus) {
    caret-color: var(--color-text-1);
    -webkit-text-fill-color: var(--color-text-1);
    -webkit-box-shadow: 0 0 0 1000px var(--color-bg-3) inset;
    transition: background-color 99999s ease-in-out 0s;
  }

  :deep(.arco-input-prefix) {
    color: var(--color-text-3);
    padding-right: 8px;

    /* 账号/密码前缀图标（用户、锁）统一 24×24 */
    svg {
      width: 24px;
      height: 24px;
    }
  }

  :deep(.arco-icon-eye),
  :deep(.arco-icon-eye-invisible) {
    width: 24px;
    height: 24px;
    color: var(--color-text-3);
  }

 :deep(.arco-form-item-wrapper-col) {
  margin-bottom: 14px;
 }

  :deep(.arco-form-item-label-required) {
    color: rgb(var(--red-6));
  }
}

.login-btn {
  height: 56px;
  margin-top: 4px;
  font-size: 20px;
  font-weight: 500;
  border-radius: 4px;

  // 校验未通过（不可点击）时的颜色
  &.arco-btn-disabled,
  &.arco-btn-disabled:hover {
    color: #fff;
    background: #A5C0F4;
    border-color: #A5C0F4;
  }

  :deep(.arco-btn-icon) {
    margin-left: 4px;
  }
}
</style>
