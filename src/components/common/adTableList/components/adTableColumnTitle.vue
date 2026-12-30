<template>
  <!-- 自定义表头：title 为函数时按 Arco 原生约定调用（RenderFunction 无参） -->
  <render-dom
    v-if="typeof column.title === 'function'"
    :render="column.title"
  />
  <template v-else>
    <span v-if="!column.titleTooltip">{{ column.title }}</span>
    <!-- 表头口径注释：默认标题旁问号图标，titleTooltipType 为 dashed 时使用下划虚线；悬浮均展示气泡说明 -->
    <a-tooltip v-else>
      <template #content>
        <!-- 支持 titleTooltip 以 \n 分隔多行说明（如编码位段规则），单行文案渲染不变 -->
        <div
          v-for="(line, index) in String(column.titleTooltip).split('\n')"
          :key="index"
        >
          {{ line }}
        </div>
      </template>
      <span v-if="column.titleTooltipType === 'dashed'" class="ad-table-column__titleTip">{{ column.title }}</span>
      <span v-else class="ad-table-column__titleText">
        {{ column.title }}
        <icon-question-circle class="ad-table-column__titleIcon" />
      </span>
    </a-tooltip>
  </template>
</template>

<script lang="ts">
/**
 * 表格列标题：统一普通文案、titleTooltip 与函数式自定义表头（分组列 / 普通叶子列复用）。
 * 操作列表头仍由 AdTableColumnItem 内联渲染，以保持历史行为。
 */
import { RenderDom } from './renderDom';

export default defineComponent({
  name: 'AdTableColumnTitle',
  components: {
    RenderDom
  },
  props: {
    column: {
      type: Object as PropType<any>,
      required: true
    }
  }
});
</script>
