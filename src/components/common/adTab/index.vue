<template>
  <!--
    配置化 Tab 页签：根节点即 a-tabs，
    未声明的 props（type/size/position 等）与事件（change/tab-click 等）自动透传。
  -->
  <a-tabs
    v-model:active-key="activeKey"
    class="adTab"
  >
    <a-tab-pane
      v-for="tab in tabList"
      :key="tab.key"
      :disabled="tab.disabled"
      :closable="tab.closable"
      :deletable="tab.deletable"
      :destroy-on-hide="tab.destroyOnHide"
    >
      <template #title>
        <!-- 单个页签标题可整体自定义；默认渲染文案 + 数量徽标 -->
        <slot
          name="title"
          :tab="tab"
        >
          <span>{{ resolveLabel(tab) }}</span>
          <span
            v-if="getTabBadge(tab)"
            class="adTab__badge"
          >{{ getTabBadge(tab) }}</span>
        </slot>
      </template>
    </a-tab-pane>

    <!-- 追加自定义 a-tab-pane 或页签内容 -->
    <slot />

    <!-- a-tabs 右侧扩展区，仅在父级传入时渲染，避免空容器 -->
    <template
      v-if="$slots.extra"
      #extra
    >
      <slot name="extra" />
    </template>
  </a-tabs>
</template>

<script setup lang="ts">
/**
 * 配置化 Tab 页签：包装 a-tabs，属性与事件全量透传。
 * 解决各列表页重复手写 v-for a-tab-pane + title 插槽 + 数量徽标的问题。
 * 支持 labelKey / countMap，便于直接消费系统 MAP_LIST（key/name）与接口计数。
 */
import type { AdTabItem } from './types';

defineOptions({ name: 'AdTab', inheritAttrs: true });

// ====== Props / Model ======

const activeKey = defineModel<string | number>('activeKey');

const props = withDefaults(defineProps<{
  tabList?: readonly AdTabItem[];
  /** 页签文案字段，默认 label；系统 MAP_LIST 传 name */
  labelKey?: string;
  /** 按 tab.key 取数量徽标；有值时优先于 tab.count */
  countMap?: Record<string | number, number | null | undefined>;
}>(), {
  tabList: () => [],
  labelKey: 'label',
  countMap: undefined
});

// ====== 工具 ======

/**
 * 取页签文案：按 labelKey 读字段，缺省回退 label。
 * @param tab 页签项
 */
const resolveLabel = (tab: AdTabItem): string => {
  const value = tab[props.labelKey];
  if (value != null && value !== '') {
    return String(value);
  }
  return tab.label != null ? String(tab.label) : '';
};

/**
 * 取可展示的数量徽标文案：countMap[key] 优先，否则用 tab.count。
 * 未传（undefined / null）不展示；明确为 0 时仍展示「0」，与列表页「无数据也显示 0」一致。
 * @param tab 页签项
 */
const getTabBadge = (tab: AdTabItem): string => {
  // 页签显式声明隐藏徽标时优先处理（即使 countMap / count 有值也不展示）
  if (tab.hideCount) {
    return '';
  }
  let count: number | null | undefined = tab.count;
  if (props.countMap && Object.prototype.hasOwnProperty.call(props.countMap, tab.key)) {
    count = props.countMap[tab.key];
  }
  if (count === undefined || count === null) {
    return '';
  }
  return String(count);
};
</script>

<style scoped lang="less">
.adTab {
  .adTab__badge {
    margin-left: 6px;
    background: var(--color-fill-3);
    color: var(--color-text-2);
    font-size: 12px;
    padding: 2px 6px;
    border-radius: 10px;
    font-weight: 500;
  }

  // 当前激活 tab 的数量徽标高亮为主题色
  :deep(.arco-tabs-tab-active) {
    .adTab__badge {
      background: rgb(var(--primary-6));
      color: var(--color-white);
    }
  }
}
</style>
