<template>
  <!-- 翻译页：说明 + 表单 + 初译 / 润色双结果 -->
  <AdMainContent>
    <AdPageHeader title="翻译" />

    <!-- 说明：走 /ai/translate；原文超过阈值时后端额外润色 -->
    <a-typography-paragraph
      type="secondary"
      class="textTranslationPage__desc"
    >
      输入文本后调用接口
      <code>/ai/translate</code>
      进行翻译。原文超过 {{ LONG_TEXT_MIN_LENGTH }} 个字符时会在初译后再做润色，两份结果分别展示。
    </a-typography-paragraph>

    <!-- 表单：目标语言、原文与提交 -->
    <a-card
      :bordered="true"
      class="textTranslationPage__card"
    >
      <a-form
        :model="formModel"
        layout="vertical"
      >
        <!-- 目标语言：下拉只选中文或英文 -->
        <a-form-item
          label="目标语言"
          field="language"
        >
          <a-select
            v-model="formModel.language"
            :options="TRANSLATE_LANGUAGE_MAP_LIST"
            :field-names="OPTION_FIELD_NAMES"
          />
        </a-form-item>

        <!-- 原文：翻译中禁用，避免半途改稿 -->
        <a-form-item
          label="原文"
          field="text"
        >
          <a-textarea
            v-model="formModel.text"
            :auto-size="{ minRows: 5, maxRows: 12 }"
            placeholder="输入要翻译的内容"
            :disabled="loading"
            allow-clear
          />
        </a-form-item>

        <!-- 提交：loading 或原文为空时禁用 -->
        <a-form-item>
          <a-button
            type="primary"
            :loading="loading"
            :disabled="!formModel.text.trim()"
            @click="onSubmit"
          >
            {{ loading ? '翻译中…' : '开始翻译' }}
          </a-button>
        </a-form-item>
      </a-form>
    </a-card>

    <!-- 错误提示：接口失败时展示 -->
    <a-alert
      v-if="error"
      class="textTranslationPage__error"
      type="error"
      :title="error"
      closable
      @close="error = ''"
    />

    <!-- 结果区：初译与润色分栏展示 -->
    <div
      v-if="showResultArea"
      class="textTranslationPage__results"
    >
      <!-- 原文翻译：始终展示接口 translation -->
      <a-card
        class="textTranslationPage__result"
        title="原文翻译"
        :bordered="true"
      >
        <pre class="textTranslationPage__resultBody">{{ translation }}<span
          v-if="loading && !translation"
          class="textTranslationPage__cursor"
        >|</span></pre>
      </a-card>

      <!-- 润色译文：有内容则展示；短文结束后说明未润色 -->
      <a-card
        class="textTranslationPage__result"
        title="润色译文"
        :bordered="true"
      >
        <pre
          v-if="polished"
          class="textTranslationPage__resultBody"
        >{{ polished }}</pre>
        <pre
          v-else-if="loading"
          class="textTranslationPage__resultBody"
        ><span class="textTranslationPage__cursor">|</span></pre>
        <a-typography-paragraph
          v-else
          type="secondary"
          class="textTranslationPage__emptyHint"
        >
          原文未超过 {{ LONG_TEXT_MIN_LENGTH }} 个字符，未进行润色。
        </a-typography-paragraph>
      </a-card>
    </div>
  </AdMainContent>
</template>

<script setup lang="ts">
/**
 * 翻译页：输入原文与目标语言，分栏展示初译与润色译文。
 * 调用 POST /ai/translate。
 */
import { postAiTranslate } from '@/api/modules/aiApi';

defineOptions({ name: 'TextTranslation' });

// ====== 常量 / 配置 ======

/** 与后端同源阈值，仅用于说明文案与空态提示 */
const LONG_TEXT_MIN_LENGTH = 10;

/** Arco Select 直接复用枚举的 key / name 字段 */
const OPTION_FIELD_NAMES = { label: 'name', value: 'key' };

/** 翻译目标语言 */
const TRANSLATE_LANGUAGE_MAP_LIST = [
  { key: '中文', name: '中文' },
  { key: '英文', name: '英文' }
];

// ====== 状态 ======

/** 表单：目标语言与原文 */
const formModel = reactive({
  language: '中文',
  text: 'hello'
});
/** 初译译文 */
const translation = ref('');
/** 润色译文；短文为空 */
const polished = ref('');
/** 请求进行中，阻止重复提交 */
const loading = ref(false);
/** 错误信息 */
const error = ref('');

/** 有结果或加载中时展示双结果区 */
const showResultArea = computed(() => {
  return Boolean(translation.value || polished.value || loading.value);
});

// ====== 事件处理 ======

/** 提交翻译：写入初译与润色两份结果 */
const onSubmit = async () => {
  const input = formModel.text.trim();
  if (!input || loading.value) return;

  loading.value = true;
  error.value = '';
  translation.value = '';
  polished.value = '';

  try {
    const result = await postAiTranslate({
      text: input,
      language: formModel.language
    });
    // 接口字段优先：translation / polished 不做本地改名
    translation.value = result.translation;
    polished.value = result.polished;
  } catch (err) {
    const caught = err as Error;
    error.value = caught.message || '翻译失败';
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped lang="less">
.textTranslationPage__desc {
  margin-bottom: 16px;
}

.textTranslationPage__card {
  margin-bottom: 16px;
}

.textTranslationPage__error {
  margin-bottom: 16px;
}

.textTranslationPage__results {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.textTranslationPage__resultBody {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
  font-family: inherit;
  font-size: 14px;
  line-height: 1.6;
  color: var(--color-text-1);
}

.textTranslationPage__emptyHint {
  margin-bottom: 0;
}

.textTranslationPage__cursor {
  animation: blink 1s step-end infinite;
  color: rgb(var(--primary-6));
}

@keyframes blink {
  50% {
    opacity: 0;
  }
}
</style>
