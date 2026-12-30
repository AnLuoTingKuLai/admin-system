<template>
  <!-- 范围日期：默认快捷项与清空能力，其他 Arco RangePicker 属性由调用方透传覆盖 -->
  <a-range-picker
    :model-value="modelValue"
    allow-clear
    :default-value="rangeDefaultValue"
    :time-picker-props="timePickerProps"
    :exchange-time="false"
    shortcuts-position="left"
    :shortcuts="RANGE_PICKER_SHORTCUTS"
    v-bind="$attrs"
    @update:model-value="emit('update:modelValue', $event)"
  />
</template>

<script setup lang="ts">
/**
 * AdRangePicker 范围日期二次封装：
 * 基于 Arco a-range-picker，统一内置查询场景常用快捷项；
 * 其他格式、时间选择、占位文案、样式等能力继续透传给底层组件。
 */
import dayjs from 'dayjs';

defineOptions({
  name: 'AdRangePicker',
  inheritAttrs: false
});

// ====== Props / Emits ======

const props = defineProps<{
  /** 当前范围值：保持与 Arco RangePicker 一致，由外部决定字符串或 dayjs 对象 */
  modelValue?: unknown;
}>();

const emit = defineEmits<{
  /** 范围值变化：透传底层 a-range-picker 的 update:modelValue */
  'update:modelValue': [value: unknown];
}>();

// ====== 默认值配置 ======

const attrs = useAttrs();

const getDayStart = (date: dayjs.Dayjs) => date.hour(0).minute(0).second(0).millisecond(0);

const getDayEnd = (date: dayjs.Dayjs) => date.hour(23).minute(59).second(59).millisecond(0);

/**
 * showTime 手选日期时，Arco 会用 defaultValue 作为两侧时间的初始值。
 * 这里固定开始侧 00:00:00、结束侧 23:59:59，避免手选后两侧时间互相继承。
 */
const rangeDefaultValue = computed(() => {
  if (!attrs.showTime) return undefined;
  return [getDayStart(dayjs()), getDayEnd(dayjs())];
});

/**
 * 时间面板默认值：showTime 时 Arco 时间面板默认取当前时间，
 * 通过 time-picker-props.defaultValue 固定为开始 00:00:00、结束 23:59:59。
 */
const timePickerProps = computed(() => {
  if (!attrs.showTime) return undefined;
  return { defaultValue: ['00:00:00', '23:59:59'] };
});

// ====== 快捷项配置 ======

/** 查询场景默认快捷项：今天 / 昨天 / 近 7 天 / 近 30 天 / 本月 / 上月（起止均为当日 00:00:00～23:59:59） */
const RANGE_PICKER_SHORTCUTS = [
  {
    label: '今天',
    value: () => [getDayStart(dayjs()), getDayEnd(dayjs())]
  },
  {
    label: '昨天',
    // 起止各用独立 dayjs 实例，避免可变对象被连续改写成同一时刻
    value: () => [
      getDayStart(dayjs().subtract(1, 'day')),
      getDayEnd(dayjs().subtract(1, 'day'))
    ]
  },
  {
    label: '近 7 天',
    value: () => [getDayStart(dayjs().subtract(6, 'day')), getDayEnd(dayjs())]
  },
  {
    label: '近 30 天',
    value: () => [getDayStart(dayjs().subtract(29, 'day')), getDayEnd(dayjs())]
  },
  {
    label: '本月',
    value: () => [getDayStart(dayjs().startOf('month')), getDayEnd(dayjs().endOf('month'))]
  },
  {
    label: '上月',
    value: () => [
      getDayStart(dayjs().subtract(1, 'month').startOf('month')),
      getDayEnd(dayjs().subtract(1, 'month').endOf('month'))
    ]
  }
];
</script>
