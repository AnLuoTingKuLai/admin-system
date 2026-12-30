<template>
  <div
    class="ad-search"
    :class="[
      `ad-search--${resolvedActionsLayout}`,
      { 'ad-search--card': card }
    ]"
    @keydown.enter="onFormEnter"
  >
    <!-- 顶部插槽：标题/提示文案等，单独一行（不使用时整行不渲染） -->
    <div
      v-if="$slots.header"
      class="ad-search__header"
    >
      <slot name="header" />
    </div>
    <!-- 查询表单项：24 栅格布局，样式参考 zm-search；回车触发查询（守卫逻辑见 onFormEnter） -->
    <a-form
      ref="formRef"
      class="ad-search__form"
      :model="form"
      auto-label-width
    >
      <a-grid
        :cols="24"
        :col-gap="12"
        :row-gap="12"
        :collapsed="gridCollapsed"
        :collapsed-rows="COLLAPSED_ROWS"
      >
        <a-grid-item
          v-for="item in visibleQueryList"
          :key="Array.isArray(item.key) ? item.key.join('_') : item.key"
          :span="item.colSpan ?? colSpan"
        >
          <a-form-item
            :field="fieldOf(item)"
            :label="item.title"
            :hide-label="isHideLabel(item)"
            :tooltip="item.tooltip"
            v-bind="item.formItemProps"
          >
            <!-- 自定义插槽：component.slot 指定插槽名 -->
            <slot
              v-if="item.component.slot"
              :name="item.component.slot"
              :model="slotModel"
              :item="item"
            />
            <!-- 通用控件：动态渲染配置组件；a-range-picker 兼容映射到 AdRangePicker -->
            <component
              :is="componentOf(item)"
              v-else
              :model-value="getModelValue(item)"
              v-bind="componentProps(item)"
              :style="componentStyle(item)"
              v-on="item.component.on || {}"
              @update:model-value="setModelValue(item, $event)"
            />
          </a-form-item>
        </a-grid-item>
      </a-grid>
    </a-form>

    <!-- 操作按钮：默认右侧同一行并排；stack 纵向堆叠与表单行对齐；block 单独一行。actions 插槽可完全自定义 -->
    <div class="ad-search__actions">
      <slot
        name="actions"
        :model="form"
        :search="search"
        :reset="reset"
        :collapsed="collapsed"
        :toggle-expand="toggleExpand"
      >
        <slot
          name="left"
          :model="form"
        />
        <!-- 查询与展开/收起同组：stack 模式下两者同在第一行，重置单独在第二行 -->
        <div class="ad-search__actions-sub">
          <a-button
            type="primary"
            @click="search()"
          >
            查询
          </a-button>
          <a-button
            v-if="expandVisible"
            type="text"
            @click="toggleExpand()"
          >
            {{ collapsed ? '展开' : '收起' }}
            <template #icon>
              <icon-down v-if="collapsed" />
              <icon-up v-else />
            </template>
          </a-button>
        </div>
        <a-button @click="reset()">
          重置
        </a-button>
      </slot>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * AdSearch 查询筛选区
 * 渲染层参考 zm-search：component.is 动态渲染任意控件，组件本身不认识具体控件类型；
 * 数据层保留 v-model：子到父在字段变更处显式 emit（单向），父到子走 watch，无循环守卫；
 * 不带 crud，查询/重置仅抛出事件并暴露方法，由页面自行刷新数据。
 */
import type { CSSProperties } from 'vue';
import type { FormInstance } from '@arco-design/web-vue';
import type { AdSearchItem, AdSearchModel, AdSearchQueryParams } from './types';
import { cloneDeep } from 'lodash-es';
import { AdRangePicker } from '@/components/common';

defineOptions({ name: 'AdSearch' });

const props = withDefaults(defineProps<{
  /** 查询表单的值 */
  modelValue?: AdSearchModel;
  /** 查询项配置 */
  queryList?: AdSearchItem[];
  /** 查询项全局列宽（24 栅格），可被单项 colSpan 覆盖 */
  colSpan?: number;
  /** 隐藏全部表单项 label（默认隐藏），可被单项 hideLabel 覆盖 */
  hideLabel?: boolean;
  /** 是否显示展开/收起按钮（仅在表单超过折叠保留行数时出现） */
  showExpandBtn?: boolean;
  /** 是否默认展开 */
  defaultExpand?: boolean;
  /**
   * 操作按钮布局
   * @description auto：自动，表单可见行数 ≥2 时按 stack 展示，否则按 inline（默认）；inline：右侧同一行并排；stack：右侧纵向堆叠，与表单行逐行对齐；block：按钮组单独一行，表单占满整行宽度
   */
  actionsLayout?: 'auto' | 'inline' | 'stack' | 'block';
  /** 卡片形态：独立白底卡片（带内边距）；页面顶栏传 true，弹框等场景不传保持透明 */
  card?: boolean;
}>(), {
  modelValue: () => ({}),
  queryList: () => [],
  colSpan: 8,
  hideLabel: true,
  showExpandBtn: false,
  defaultExpand: false,
  actionsLayout: 'auto',
  card: false
});

const emit = defineEmits<{
  'update:modelValue': [value: AdSearchModel];
  /** 点击查询：携带格式化后的查询参数（剔除 undefined/null） */
  query: [params: AdSearchQueryParams];
  /** 点击重置：表单已恢复初始值 */
  'reset-query': [];
  /** 展开/收起状态变化 */
  'expand-change': [expanded: boolean];
}>();

// ====== 表单数据（v-model：子到父显式 emit，父到子 watch） ======

const form = ref<AdSearchModel>({ ...props.modelValue });
// 初始值快照，重置时恢复
const initialValue = { ...props.modelValue };
// 记录自身最近一次 emit 的对象，父级回写时按引用跳过，避免无意义的重赋值
let lastEmit: AdSearchModel | null = null;

const emitModel = () => {
  lastEmit = { ...form.value };
  emit('update:modelValue', lastEmit);
};

watch(() => props.modelValue, (value) => {
  if (value === lastEmit) return;
  form.value = { ...(value || {}) };
}, { deep: true });

// slot 作用域的 model 代理：插槽内 v-model 修改同样触发 emit
const slotModel = new Proxy({} as AdSearchModel, {
  get: (_, key: string) => form.value[key],
  set: (_, key: string, value: unknown) => {
    form.value[key] = value;
    emitModel();
    return true;
  }
});

// ====== 展开 / 收起 ======

/** 单项显隐：布尔值直接判定；函数式读取 form 联动字段，响应式依赖变化自动重算 */
const isItemHidden = (item: AdSearchItem): boolean =>
  (typeof item.hide === 'function' ? item.hide(form.value, item) : Boolean(item.hide));

/** 实际渲染的查询项：剔除 hide 项 */
const visibleQueryList = computed(() => props.queryList.filter((item) => !isItemHidden(item)));

/** 单项绑定的全部字段（范围控件 key 为 [开始key, 结束key]） */
const fieldKeysOf = (item: AdSearchItem): string[] => (Array.isArray(item.key) ? item.key : [item.key]);

// 联动隐藏时清空该项字段（恢复初始值快照），避免隐藏项的残留值被查询携带；
// 只对「本次新隐藏」的项清值，重新显示时由初始快照兜底，不会反复重算
let prevHiddenKeys = new Set<string>();
watch(visibleQueryList, (list) => {
  const visible = new Set(list);
  const hiddenKeys = new Set(props.queryList.filter((item) => !visible.has(item)).flatMap(fieldKeysOf));
  let cleared = false;
  hiddenKeys.forEach((key) => {
    if (prevHiddenKeys.has(key)) return;
    form.value[key] = cloneDeep(initialValue[key]);
    cleared = true;
  });
  prevHiddenKeys = hiddenKeys;
  if (cleared) emitModel();
}, { flush: 'sync' });

/** 折叠时保留的行数 */
const COLLAPSED_ROWS = 2;

const collapsed = ref(!props.defaultExpand);

/** 表单总行数：按 24 栅格顺序装包计算（只统计可见项，hide 项不占行） */
const totalRows = computed(() => {
  let rows = 1;
  let used = 0;
  visibleQueryList.value.forEach((item) => {
    const span = Math.min(item.colSpan ?? props.colSpan, 24);
    if (used + span > 24) {
      rows += 1;
      used = span;
    } else {
      used += span;
    }
  });
  return rows;
});

/** 展开/收起按钮：仅在表单总行数超过折叠保留行数时出现 */
const expandVisible = computed(() => props.showExpandBtn && totalRows.value > COLLAPSED_ROWS);

// 仅有展开/收起按钮时才折叠，否则始终展示全部行
const gridCollapsed = computed(() => expandVisible.value && collapsed.value);

/** 当前可见行数（折叠时按折叠保留行数计） */
const visibleRows = computed(() => (gridCollapsed.value ? Math.min(COLLAPSED_ROWS, totalRows.value) : totalRows.value));

/** 实际生效的按钮布局：auto 时可见行数 ≥2 按 stack，否则按 inline */
const resolvedActionsLayout = computed(() => {
  if (props.actionsLayout !== 'auto') return props.actionsLayout;
  return visibleRows.value >= 2 ? 'stack' : 'inline';
});

const toggleExpand = () => {
  collapsed.value = !collapsed.value;
  emit('expand-change', !collapsed.value);
};

// ====== 渲染辅助 ======

const fieldOf = (item: AdSearchItem): string => (Array.isArray(item.key) ? item.key[0] as string : item.key);

/** label：默认隐藏；单项 hideLabel 可双向覆盖组件级设置（走 arco form-item 的 hide-label，输入框占满整格） */
const isHideLabel = (item: AdSearchItem) => Boolean(item.hideLabel ?? props.hideLabel);

/** 历史查询配置仍可写 a-range-picker，实际使用独立二次封装的 AdRangePicker */
const componentOf = (item: AdSearchItem) => (item.component.is === 'a-range-picker' ? AdRangePicker : item.component.is);

/** 默认 allowClear，可被 component.props 覆盖 */
const componentProps = (item: AdSearchItem) => ({ allowClear: true, ...item.component.props });

const componentStyle = (item: AdSearchItem): CSSProperties => ({ width: '100%', ...item.component.style });

/** 字段变更：赋值并同步父级 */
const onFieldChange = (field: string, value: unknown) => {
  form.value[field] = value;
  emitModel();
};

/** 范围控件：桥接 [开始key, 结束key] 两个字段 */
const getRangeValue = (item: AdSearchItem) => {
  const [startKey = '', endKey = ''] = item.key as string[];
  const start = form.value[startKey];
  const end = form.value[endKey];
  return start || end ? [start, end] : [];
};

const setRangeValue = (item: AdSearchItem, value: unknown) => {
  const [startKey = '', endKey = ''] = item.key as string[];
  const range = (Array.isArray(value) ? value : []) as unknown[];
  form.value[startKey] = range[0];
  form.value[endKey] = range[1];
  emitModel();
};

/** 控件值读取：key 为数组时走范围桥接 */
const getModelValue = (item: AdSearchItem) => (Array.isArray(item.key) ? getRangeValue(item) : form.value[fieldOf(item)]);

/** 控件值回写：key 为数组时走范围桥接 */
const setModelValue = (item: AdSearchItem, value: unknown) => {
  if (Array.isArray(item.key)) {
    setRangeValue(item, value);
  } else {
    onFieldChange(fieldOf(item), value);
  }
};

/** 剔除 undefined/null 的查询参数 */
const formatQuery = (query: AdSearchModel = {}): AdSearchQueryParams => {
  const result: AdSearchModel = {};
  Object.keys(query).forEach((key) => {
    if (query[key] !== undefined && query[key] !== null) {
      result[key] = query[key];
    }
  });
  return result;
};

// ====== 查询 / 重置 ======

const formRef = ref<FormInstance>();

/** 查询：校验通过后抛出 query 事件，由页面自行请求数据 */
const search = async (data: AdSearchModel = {}) => {
  const errors = await formRef.value?.validate();
  if (errors) return Promise.reject(errors);
  const params = formatQuery({ ...form.value, ...data });
  // 兜底剔除隐藏项字段：即便存在外部直改 form 的残留值，也不参与查询
  props.queryList.filter(isItemHidden).flatMap(fieldKeysOf).forEach((key) => {
    delete params[key];
  });
  emit('query', params);
  return params;
};

/** 重置：恢复初始值并抛出 reset-query 事件 */
const reset = (data: AdSearchModel = {}) => {
  form.value = { ...initialValue, ...data };
  formRef.value?.clearValidate();
  emitModel();
  emit('reset-query');
};

/**
 * 回车查询：仅 arco 单行输入框（a-input 系列）生效，对齐 zm-search 的 @press-enter 行为。
 * 按原生类名 arco-input 判定，select、日期选择器、textarea、按钮的回车天然不参与查询；
 * isComposing 挡住中文输入法组词中的回车（确认候选词不该触发查询）；
 * preventDefault 挡住原生 form 在单个输入框时的隐式提交（会刷新页面）。
 */
const onFormEnter = (e: KeyboardEvent) => {
  if (e.isComposing) return;
  if (!(e.target as HTMLElement).classList.contains('arco-input')) return;
  e.preventDefault();
  search();
};

// ====== 暴露的表单操作方法 ======

const getField = (field?: string) => (field ? form.value[field] : form.value);

const setField = (field: string, value: unknown) => {
  form.value[field] = value;
  emitModel();
};

const bindFields = (model: AdSearchModel) => {
  Object.assign(form.value, model);
  emitModel();
};

defineExpose({
  get model () {
    return form.value;
  },
  search,
  reset,
  toggleExpand,
  getField,
  setField,
  bindFields,
  validate: (callback?: Parameters<FormInstance['validate']>[0]) => formRef.value?.validate(callback),
  validateField: (field: string | string[], callback?: Parameters<FormInstance['validateField']>[1]) => formRef.value?.validateField(field, callback),
  resetFields: (field?: string | string[]) => formRef.value?.resetFields(field),
  clearValidate: (field?: string | string[]) => formRef.value?.clearValidate(field)
});
</script>

<style lang="less" scoped>
// 样式照抄 zm-search：左侧表单 flex:1，右侧操作按钮；按钮布局由 actionsLayout 决定
.ad-search {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  align-items: flex-start;
  margin-bottom: 12px;
  border-radius: 4px;

  // 顶部插槽独占一行：抵消容器 row-gap，与表单行距保持 12px
  &__header {
    flex-basis: 100%;
    margin-bottom: -12px;
  }

  &--card {
    padding: 12px;
    background: var(--color-bg-2);
  }

  &__form {
    flex: 1;

    :deep(.arco-form-item) {
      margin-right: 0;
      margin-bottom: 0;
    }
  }

  // inline（默认 auto 的单行形态）：右侧同一行并排，空间不足时折行
  &__actions {
    display: flex;
    flex-shrink: 0;
    flex-wrap: wrap;
    gap: 12px;
    justify-content: flex-end;
  }

  // 查询 + 展开/收起同组：stack 模式下两者同在第一行
  &__actions-sub {
    display: flex;
    gap: 12px;
    justify-content: flex-end;
  }

  // stack（默认 auto 的多行形态）：右侧纵向堆叠，行距与 grid row-gap 一致，与表单行逐行对齐；每行按钮靠左
  &--stack &__actions {
    flex-direction: column;
    flex-wrap: nowrap;
    align-items: flex-start;
  }

  // block：按钮组单独一行，表单占满整行宽度
  &--block {
    flex-direction: column;
    gap: 12px;
  }

  &--block &__actions {
    width: 100%;
  }

  :deep(.arco-form-item-extra) {
    margin-top: 0;
  }
}
</style>
