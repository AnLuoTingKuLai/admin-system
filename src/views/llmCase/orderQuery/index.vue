<template>
  <!-- 订单查询页：输入订单相关问题并调用 /ai/query_order -->
  <AdMainContent>
    <AdPageHeader title="订单查询" />
    <AgentTaskRunner
      endpoint="/ai/query_order"
      description="缺订单号时由后端追问。"
      :default-content="ORDER_EXAMPLE_CONTENT"
      :submit-task="postAiQueryOrder"
    />
  </AdMainContent>
</template>

<script setup lang="ts">
/**
 * 订单查询页：复用 AgentTaskRunner，固定调用 POST /ai/query_order。
 */
import { postAiQueryOrder } from '@/api/modules/aiApi';
import AgentTaskRunner from '../components/agentTaskRunner/index.vue';

defineOptions({ name: 'OrderQuery' });

// ====== 常量 / 配置 ======

/** 订单查询默认示例 */
const ORDER_EXAMPLE_CONTENT = '帮我查一下订单 ORD-1001 现在什么状态？有没有发货？';
</script>
