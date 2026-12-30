<template>
  <!-- 选择器：兼容原 ad-select 的静态选项、远程加载与 v-model 透传 -->
  <a-select
    v-bind="selectAttrs"
    :model-value="modelValue"
    :placeholder="placeholder"
    :options="resolvedOptions"
    :multiple="multiple"
    :allow-clear="clearable"
    :allow-search="allowSearch"
    :filter-option="filterOption"
    :loading="loading"
    @update:model-value="onUpdateModelValue"
    @search="onSearch"
    @dropdown-reach-bottom="onReachBottom"
  >
    <slot />
  </a-select>
</template>

<script setup lang="ts">
/**
 * AdSelect 本地选择器：在 Arco Select 上兼容 ad 的 optionList/getApi/remoteMethod 参数。
 */
import type { AdSelectOption } from './types';

defineOptions({ name: 'AdSelect' });

// ====== Props / Emits ======
const props = withDefaults(defineProps<{
  modelValue?: string | number | boolean | Array<string | number | boolean>;
  labelKey?: string;
  valueKey?: string;
  disabledKey?: string;
  placeholder?: string;
  clearable?: boolean;
  multiple?: boolean;
  checkAll?: boolean;
  isInitLoad?: boolean;
  getApi?:(params: Record<string, unknown>) => Promise<unknown> | unknown;
  remoteMethod?: (params: Record<string, unknown>) => Promise<unknown> | unknown;
  params?: Record<string, unknown>;
  pageNum?: number;
  pageSize?: number;
  initRemoteKey?: string;
  allowSearch?: boolean;
  filterOption?: boolean;
  optionList?: AdSelectOption[];
  initOption?: AdSelectOption;
}>(), {
  labelKey: 'label',
  valueKey: 'value',
  disabledKey: 'disabled',
  clearable: true,
  multiple: false,
  checkAll: false,
  isInitLoad: false,
  pageNum: 1,
  pageSize: 20,
  allowSearch: true,
  filterOption: true,
  optionList: () => []
});

const emit = defineEmits<{
  'update:modelValue': [value: string | number | boolean | Array<string | number | boolean> | undefined];
  change: [value: string | number | boolean | Array<string | number | boolean> | undefined];
}>();

const attrs = useAttrs();

// ====== 状态 ======
const loading = ref(false);
const remoteOptions = ref<AdSelectOption[]>([]);
const page = ref(props.pageNum);
const keyword = ref('');

// ====== 派生数据 ======
const selectAttrs = computed(() => {
  const { options, ...restAttrs } = attrs;
  return restAttrs;
});

const normalizeOptions = (list: unknown): AdSelectOption[] => {
  if (Array.isArray(list)) {
    return list as AdSelectOption[];
  }

  if (list && typeof list === 'object') {
    const data = list as { data?: unknown; list?: unknown; records?: unknown };
    if (Array.isArray(data.data)) return data.data as AdSelectOption[];
    if (Array.isArray(data.list)) return data.list as AdSelectOption[];
    if (Array.isArray(data.records)) return data.records as AdSelectOption[];
  }

  return [];
};

const toArcoOption = (item: AdSelectOption) => ({
  ...item,
  label: String(item[props.labelKey] ?? item.label ?? ''),
  value: item[props.valueKey] ?? item.value,
  disabled: Boolean(item[props.disabledKey] ?? item.disabled)
});

const resolvedOptions = computed<Record<string, unknown>[]>(() => {
  const baseOptions = props.getApi || props.remoteMethod ? remoteOptions.value : props.optionList;
  const options = props.initOption ? [props.initOption, ...baseOptions] : baseOptions;
  return options.map(toArcoOption);
});

// ====== 数据加载 ======
const loadOptions = async (append = false) => {
  const request = props.remoteMethod || props.getApi;
  if (!request) return;

  loading.value = true;
  try {
    const result = await request({
      ...(props.params || {}),
      page: page.value,
      pageNum: page.value,
      pageSize: props.pageSize,
      keyword: keyword.value,
      [props.initRemoteKey || 'keyword']: keyword.value
    });
    const list = normalizeOptions(result);
    remoteOptions.value = append ? [...remoteOptions.value, ...list] : list;
  } finally {
    loading.value = false;
  }
};

// ====== 事件处理 ======
const onUpdateModelValue = (
  value: string | number | boolean | Record<string, unknown> | Array<string | number | boolean | Record<string, unknown>> | undefined
) => {
  emit('update:modelValue', value as string | number | boolean | Array<string | number | boolean> | undefined);
  emit('change', value as string | number | boolean | Array<string | number | boolean> | undefined);
};

const onSearch = (value: string) => {
  keyword.value = value;
  page.value = props.pageNum;
  loadOptions();
};

const onReachBottom = () => {
  if (!props.getApi && !props.remoteMethod) return;
  page.value += 1;
  loadOptions(true);
};

watch(
  () => [props.params, props.optionList],
  () => {
    if (props.getApi || props.remoteMethod) {
      page.value = props.pageNum;
      loadOptions();
    }
  },
  { deep: true }
);

onMounted(() => {
  if (props.isInitLoad || props.getApi || props.remoteMethod) {
    loadOptions();
  }
});
</script>
