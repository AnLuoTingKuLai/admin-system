<template>
  <div class="adDetail">
    <div
      v-for="group in groupList"
      :key="group.key"
      class="adDetail__group"
    >
      <!-- 分组标题：外部命名插槽 > 默认 AdTitle -->
      <div
        v-if="showTitle(group)"
        class="adDetail__groupTitle"
      >
        <slot
          v-if="hasTitleSlot(group)"
          :name="titleSlotName(group)"
          :title="resolveTitle(group.title)"
          :data="data"
          :group="group"
        />
        <AdTitle
          v-else
          :title="resolveTitle(group.title)"
        />
      </div>

      <a-descriptions
        v-bind="{ ...descriptionsProps, ...group.descriptions }"
      >
        <a-descriptions-item
          v-for="(item, index) in group.items"
          :key="`${item.field}-${index}`"
          :span="item.span ?? 1"
        >
          <!-- label 插槽：默认渲染 item.label；外部可用 #label="{ item }" 自定义（如追加「已修改」标记） -->
          <template #label>
            <slot
              name="label"
              :item="item"
              :data="data"
            >{{ item.label }}</slot>
          </template>
          <!-- 自定义内容插槽：item.slot 指定插槽名，优先级最高 -->
          <slot
            v-if="item.slot"
            :name="item.slot"
            :value="resolveRawValue(item)"
            :data="data"
            :item="item"
          />
          <!-- 枚举 Tag：type=tag + config.optionList -->
          <AdTag
            v-else-if="item.type === 'tag'"
            :model-value="resolveRawValue(item)"
            :option-list="getTagOptionList(item)"
          />
          <!-- 链接跳转：type=link + config.link（name/query/params） -->
          <a-link
            v-else-if="item.type === 'link' && canNavigate(item)"
            @click="onLinkClick(item)"
          >
            {{ resolveLinkText(item) }}
          </a-link>
          <template v-else-if="item.type === 'link'">
            {{ resolveLinkText(item) || '-' }}
          </template>
          <template v-else>
            {{ formatValue(item) }}
          </template>
        </a-descriptions-item>
      </a-descriptions>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * AdDetail 详情描述组件：基于 Arco Descriptions 的配置化只读详情展示。
 * 替代页面内手写 v-for 的 a-descriptions；参考 zm-detail 裁剪而来——不含弹窗、
 * 不含 CRUD/数据请求，数据由使用方通过 data 传入，组件只做格式化与渲染。
 * 对外接口：props data / groups 及 descriptions 常用配置；groups 每组自带 items，
 * item.type=tag / link 内置枚举与跳转；相关参数统一放 item.config（optionList / link / linkText）。
 */
import type { RouteLocationRaw } from 'vue-router';
import type {
  AdDetailData,
  AdDetailDescriptionsProps,
  AdDetailGroup,
  AdDetailItem,
  AdDetailLinkItem,
  AdDetailTagItem
} from './types';
import AdTag from '../adTag/index.vue';
import AdTitle from '../adTitle/index.vue';

defineOptions({ name: 'AdDetail' });

/** query/params 中表示「取当前 field 值」的占位符 */
const LINK_VALUE_TOKEN = '$value';

/** 标题渲染上下文：groupList 元素中标题所需字段 */
type TitleGroupContext = {
  key: string | number;
  name?: string | number;
  title?: string | ((data: AdDetailData) => string);
};

defineSlots<{
  [key: string]:(scope: { value?: unknown; data: AdDetailData; item?: AdDetailItem; title?: string; group?: TitleGroupContext }) => unknown;
}>();

// ====== Props ======
const props = withDefaults(defineProps<{
  /** 详情数据 */
  data?: AdDetailData;
  /** 分组配置：每组自带字段列表，一个数组即完整详情结构 */
  groups?: AdDetailGroup[];
  /** 每行放置的数据个数；支持响应式配置 */
  column?: AdDetailDescriptionsProps['column'];
  /** 排列方式 */
  layout?: AdDetailDescriptionsProps['layout'];
  /** 文字对齐位置 */
  align?: AdDetailDescriptionsProps['align'];
  /** 大小 */
  size?: AdDetailDescriptionsProps['size'];
  /** 是否显示边框 */
  bordered?: boolean;
  /** 数据标签的样式 */
  labelStyle?: AdDetailDescriptionsProps['labelStyle'];
  /** 数据内容的样式 */
  valueStyle?: AdDetailDescriptionsProps['valueStyle'];
  /** 描述表格的 layout-fixed */
  tableLayout?: AdDetailDescriptionsProps['tableLayout'];
}>(), {
  data: () => ({}),
  groups: () => [],
  column: 2,
  layout: undefined,
  align: undefined,
  size: undefined,
  bordered: true,
  labelStyle: undefined,
  valueStyle: undefined,
  tableLayout: 'fixed'
});

// ====== 标题渲染 ======

const $slots = useSlots();
const router = useRouter();

/** 标题文本：支持函数按 data 动态计算 */
const resolveTitle = (title?: string | ((data: AdDetailData) => string)): string =>
  typeof title === 'function' ? String(title(props.data) ?? '') : (title ?? '');

/** 分组标题外部插槽名：有 name 用 #title-{name}，缺省用 #title */
const titleSlotName = (group: TitleGroupContext): string =>
  group.name !== undefined ? `title-${group.name}` : 'title';

/** 是否存在分组标题外部插槽 */
const hasTitleSlot = (group: TitleGroupContext): boolean =>
  !!$slots[titleSlotName(group)];

/** 分组是否渲染标题区：有外部插槽 / 有标题文本 */
const showTitle = (group: TitleGroupContext) =>
  hasTitleSlot(group) || !!resolveTitle(group.title);

// ====== 状态 ======
/** 透传给 a-descriptions 的整组配置 */
const descriptionsProps = computed<AdDetailDescriptionsProps>(() => ({
  column: props.column,
  layout: props.layout,
  align: props.align,
  size: props.size,
  bordered: props.bordered,
  labelStyle: props.labelStyle,
  valueStyle: props.valueStyle,
  tableLayout: props.tableLayout
}));

/** 分组结果：遍历 groups，剔除隐藏项与空分组 */
const groupList = computed(() =>
  props.groups
    .map((group, index) => ({
      name: group.name,
      key: group.name ?? index,
      title: group.title,
      descriptions: group.descriptions,
      items: (group.items ?? []).filter((item) => !isHidden(item))
    }))
    .filter((group) => group.items.length > 0)
);

// ====== 取值 / 显隐 ======
const isHidden = (item: AdDetailItem) => (typeof item.hidden === 'function' ? item.hidden(props.data) : !!item.hidden);

/** 原始字段值：data[field] 优先，缺省时用 item.value */
const resolveRawValue = (item: AdDetailItem) => props.data[item.field] ?? item.value;

/** 取值优先级：data[field] → item.value（默认值）→ formatter → symbol 后缀 → 空值兜底 '-' */
const formatValue = (item: AdDetailItem) => {
  const raw = resolveRawValue(item);
  const value = item.formatter ? item.formatter(raw, props.data) : raw;
  if (value === null || value === undefined || value === '') {
    return '-';
  }

  // type=thousand：仅负责把可解析的数字渲染为千位分隔；无法解析则回退原值
  const formattedValue = item.type === 'thousand' ? formatThousandSeparatorValue(value) : value;

  if (item.symbol) {
    return `${formattedValue}${item.symbol}`;
  }

  return formattedValue;
};

/** type=thousand：把可解析数字渲染为千位分隔（1000000 -> 1,000,000） */
const formatThousandSeparatorValue = (value: unknown): string => {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value.toLocaleString('en-US') : String(value);
  }

  if (typeof value === 'string') {
    const cleaned = value.replace(/,/g, '');
    const num = Number(cleaned);
    return Number.isFinite(num) ? num.toLocaleString('en-US') : value;
  }

  const num = Number(value);
  return Number.isFinite(num) ? num.toLocaleString('en-US') : String(value);
};

/** 是否为 http(s) 外链 */
const isExternalUrl = (target: string) => /^https?:\/\//i.test(target);

// ====== link / tag 取值（按 type 收窄） ======

/** type=tag 时取出 optionList；模板里避免直接碰联合类型的 config */
const getTagOptionList = (item: AdDetailTagItem) => item.config.optionList;

/**
 * 将 config.link.params / query 的字段名映射解析为实际值
 * @returns 解析结果；任一字段值为空时返回 null（不可跳转）
 */
const resolveRouteRecord = (
  map: Record<string, string> | undefined,
  item: AdDetailLinkItem
): Record<string, string> | undefined | null => {
  if (!map) {
    return undefined;
  }
  const result: Record<string, string> = {};
  for (const [key, fieldName] of Object.entries(map)) {
    const raw = fieldName === LINK_VALUE_TOKEN
      ? resolveRawValue(item)
      : props.data[fieldName];
    if (raw === null || raw === undefined || raw === '') {
      return null;
    }
    result[key] = String(raw);
  }
  return result;
};

/** 将 config.link 解析为 vue-router 跳转目标 */
const resolveLinkTo = (item: AdDetailLinkItem): string | RouteLocationRaw | null | undefined => {
  const link = item.config.link;
  if (!link.name && !link.path) {
    return undefined;
  }

  const params = resolveRouteRecord(link.params, item);
  if (params === null) {
    return null;
  }
  const query = resolveRouteRecord(link.query, item);
  if (query === null) {
    return null;
  }

  if (link.name) {
    return {
      name: link.name,
      ...(params ? { params } : {}),
      ...(query ? { query } : {})
    };
  }

  // 纯外链且无 params/query 时直接返回字符串，便于 window.open
  if (link.path && isExternalUrl(link.path) && !params && !query) {
    return link.path;
  }

  return {
    path: link.path as string,
    ...(params ? { params } : {}),
    ...(query ? { query } : {})
  };
};

/** 链接文案：config.linkText > formatter/字段值 */
const resolveLinkText = (item: AdDetailLinkItem) => {
  const raw = resolveRawValue(item);
  const linkText = item.config.linkText;
  if (typeof linkText === 'function') {
    return linkText(raw, props.data) || '-';
  }
  if (linkText !== undefined && linkText !== null && linkText !== '') {
    return linkText;
  }
  return formatValue(item);
};

/** 是否可点击：存在有效跳转目标，且文案不是空占位 */
const canNavigate = (item: AdDetailLinkItem) => {
  const target = resolveLinkTo(item);
  if (target === null || target === undefined || target === '') {
    return false;
  }
  const text = resolveLinkText(item);
  return text !== '-' && text !== '';
};

/** 点击链接：外链新开页，站内走 vue-router（支持 params / query） */
const onLinkClick = (item: AdDetailLinkItem) => {
  const target = resolveLinkTo(item);
  if (target === null || target === undefined || target === '') {
    return;
  }
  if (typeof target === 'string' && isExternalUrl(target)) {
    window.open(target, '_blank', 'noopener,noreferrer');
    return;
  }
  router.push(target);
};
</script>

<style lang="less">
.adDetail {
  // 分组间距：相邻 descriptions 之间留空
  .adDetail__group + .adDetail__group {
    margin-top: 16px;
  }

  // table-layout:fixed 下长 label（如「是否为我公司法务标准合同」）默认 nowrap 会溢出，允许换行展示
  .arco-descriptions-item-label-block {
    white-space: normal;
    word-break: break-word;
  }
}
</style>
