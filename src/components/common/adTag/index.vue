<template>
  <!-- 枚举 Tag：单值渲染一个；数组按项渲染多个 -->
  <a-space
    v-if="matchedOptions.length"
    wrap
  >
    <a-tag
      v-for="option in matchedOptions"
      :key="String(option.key)"
      :color="isHexColor(option.color) ? undefined : option.color"
      :style="isHexColor(option.color) ? hexTagStyle(option.color as string) : undefined"
      :size="size"
    >
      {{ option.name }}
    </a-tag>
  </a-space>
  <span v-else>-</span>
</template>

<script setup lang="ts">
/**
 * 枚举 Tag：统一处理枚举 key 到 Tag 文案和颜色的展示。
 * 对外接收单个 key 或 key 数组，以及 optionList，避免页面重复手写 map[key]?.name/color。
 */
import type { AdTagOption, AdTagValue } from './types';

// ====== Props / Model ======

const modelValue = defineModel<AdTagValue | Array<string | number | boolean>>();

const props = withDefaults(defineProps<{
  optionList: readonly AdTagOption[];
  size?: 'small' | 'medium' | 'large';
}>(), {
  size: 'small'
});

// ====== 展示配置 ======

/** 归一化为 key 列表：单值包一层，空值 / 空数组不渲染 Tag */
const valueList = computed(() => {
  const value = modelValue.value;
  if (value === undefined || value === null || value === '') {
    return [];
  }
  if (Array.isArray(value)) {
    return value.filter((item) => item !== undefined && item !== null && item !== '');
  }
  return [value];
});

/** 按 key 命中 optionList；全部未命中时外层展示 - */
const matchedOptions = computed(() =>
  valueList.value
    .map((key) => props.optionList.find((item) => item.key === key))
    .filter((item): item is AdTagOption => Boolean(item))
);

// ====== 颜色渲染 ======

/** 自定义 hex 色值（如字典 color）：a-tag 的 color 属性收到 hex 会渲染为实色底，需改派生淡色样式 */
const HEX_COLOR_RE = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
const isHexColor = (color?: string) => Boolean(color && HEX_COLOR_RE.test(color));

/** hex 色值派生淡色 Tag 样式：淡底 + 深字；不设边框色（a-tag 有 transparent 占位边框，设了会显形） */
const hexTagStyle = (color: string) => ({
  color,
  backgroundColor: `${color}1A`
});
</script>
