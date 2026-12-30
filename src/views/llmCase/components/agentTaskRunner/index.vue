<template>
  <!-- Agent 任务执行面板：说明 + 任务输入 + AI 返回与格式化结果 -->
  <div class="agentTaskRunner">
    <!-- 说明：展示当前页面对应的后端接口与补充提示 -->
    <a-typography-paragraph
      type="secondary"
      class="agentTaskRunner__desc"
    >
      调用接口
      <code>{{ props.endpoint }}</code>
      。{{ props.description }}
    </a-typography-paragraph>

    <!-- 表单：任务文案输入与提交 -->
    <a-card
      :bordered="true"
      class="agentTaskRunner__card"
    >
      <a-form
        :model="formModel"
        layout="vertical"
      >
        <!-- 用户任务：默认填入该页示例，可改成任意文案后提交 -->
        <a-form-item
          label="任务"
          field="content"
        >
          <a-textarea
            v-model="formModel.content"
            :auto-size="{ minRows: 8, maxRows: 16 }"
            :disabled="loading"
            allow-clear
          />
        </a-form-item>

        <!-- 提交：loading 或文案为空时禁用 -->
        <a-form-item>
          <a-button
            type="primary"
            :loading="loading"
            :disabled="!formModel.content.trim()"
            @click="onSubmit"
          >
            {{ loading ? '运行中…' : '运行' }}
          </a-button>
        </a-form-item>
      </a-form>
    </a-card>

    <!-- 错误提示：接口失败时展示；全局拦截器也会弹出 Message -->
    <a-alert
      v-if="error"
      class="agentTaskRunner__error"
      type="error"
      :title="error"
      closable
      @close="error = ''"
    />

    <!-- 结果区：左 AI 返回 Markdown 原文，右格式化数据 -->
    <div
      v-if="showResultArea"
      class="agentTaskRunner__results"
    >
      <!-- AI 返回：直接展示接口 agent_output，不做 HTML 渲染 -->
      <a-card
        class="agentTaskRunner__result"
        title="AI 返回"
        :bordered="true"
      >
        <pre
          v-if="agentOutput"
          class="agentTaskRunner__resultBody"
        >{{ agentOutput }}</pre>
        <span
          v-else-if="loading"
          class="agentTaskRunner__cursor"
        >|</span>
      </a-card>

      <!-- 格式化数据：接口 structured_response 的 JSON -->
      <a-card
        class="agentTaskRunner__result"
        title="格式化数据"
        :bordered="true"
      >
        <pre
          v-if="structuredJson"
          class="agentTaskRunner__jsonBody"
        >{{ structuredJson }}</pre>
        <span
          v-else-if="loading"
          class="agentTaskRunner__cursor"
        >|</span>
        <a-typography-text
          v-else
          type="secondary"
        >
          无结构化回复
        </a-typography-text>
      </a-card>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * 通用 Agent 任务执行面板：输入任务文案、调用外部提交函数，并展示 AI 文本与结构化 JSON。
 * 对外：endpoint / description / defaultContent / submitTask。
 */
import type { AiAgentResult, AiAgentStructuredResponse } from '@/api/types/aiApi';

// ====== Props / Emits ======

interface AgentTaskRunnerProps {
  /** 后端接口路径，展示在顶部说明中 */
  endpoint: string;
  /** 接口路径后的补充说明文案 */
  description: string;
  /** 输入框默认填入的任务文案 */
  defaultContent: string;
  /** 调用后端 Agent 接口的提交函数 */
  submitTask: (params: { content: string }) => Promise<AiAgentResult>;
}

const props = defineProps<AgentTaskRunnerProps>();

// ====== 状态 ======

/** 发给接口的用户任务文案 */
const formModel = reactive({
  content: props.defaultContent
});
/** 接口产出的结构化对象；未产出时为 null */
const structuredResponse = ref<AiAgentStructuredResponse | null>(null);
/** AI 面向用户的 Markdown 原文 */
const agentOutput = ref('');
/** 请求进行中，阻止重复提交并禁用输入 */
const loading = ref(false);
/** 接口失败文案，驱动错误提示条展示 */
const error = ref('');

/** 有结果或加载中时展示结果区 */
const showResultArea = computed(() => {
  return Boolean(
    structuredResponse.value ||
    agentOutput.value ||
    loading.value
  );
});

/** 结构化对象格式化为可读 JSON；无对象时为空串 */
const structuredJson = computed(() => {
  if (!structuredResponse.value) {
    return '';
  }
  return JSON.stringify(structuredResponse.value, null, 2);
});

// ====== 事件处理 ======

/** 提交当前任务文案并写入结构化数据与 AI 文本 */
const onSubmit = async () => {
  const content = formModel.content.trim();
  if (!content || loading.value) return;

  // 开启加载态并清空上一次结果与错误，避免新旧响应混淆
  loading.value = true;
  error.value = '';
  structuredResponse.value = null;
  agentOutput.value = '';

  try {
    const result = await props.submitTask({ content });
    // 接口字段优先：structured_response / agent_output 不做本地改名
    structuredResponse.value = result.structured_response;
    agentOutput.value = result.agent_output;
  } catch (err) {
    const caught = err as Error;
    error.value = caught.message || '运行失败';
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped lang="less">
.agentTaskRunner {
  .agentTaskRunner__desc {
    margin-bottom: 16px;
  }

  .agentTaskRunner__card {
    margin-bottom: 16px;
  }

  .agentTaskRunner__error {
    margin-bottom: 16px;
  }

  .agentTaskRunner__results {
    display: flex;
    flex-direction: row;
    align-items: stretch;
    gap: 16px;
  }

  .agentTaskRunner__result {
    flex: 1;
    min-width: 0;
    margin-top: 0;
  }

  .agentTaskRunner__jsonBody {
    margin: 0;
    padding: 12px;
    overflow-x: auto;
    border-radius: 4px;
    background: var(--color-fill-2);
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 13px;
    line-height: 1.5;
    white-space: pre-wrap;
    word-break: break-word;
    color: var(--color-text-1);
  }

  .agentTaskRunner__resultBody {
    margin: 0;
    white-space: pre-wrap;
    word-break: break-word;
    font-family: inherit;
    font-size: 14px;
    line-height: 1.6;
    color: var(--color-text-1);
  }

  .agentTaskRunner__cursor {
    animation: blink 1s step-end infinite;
    color: rgb(var(--primary-6));
  }
}

@keyframes blink {
  50% {
    opacity: 0;
  }
}
</style>
