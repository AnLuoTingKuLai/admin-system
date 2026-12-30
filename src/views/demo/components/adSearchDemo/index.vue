<template>
  <!-- AdSearch 查询筛选区演示 -->
  <AdMainContent>
  <div class="ad-search-demo">
    <!-- 常规查询表单 -->
    <a-card
      title="常规查询表单"
      class="ad-search-demo__card"
    >
      <div class="demo-section-title">搜索场景常用控件：输入框 / 下拉 / 数字 / 级联 / 单日期 / 日期范围</div>
      <AdSearch
        v-model="basicForm"
        :query-list="basicList"
        @query="onBasicQuery"
        @reset-query="onBasicReset"
      />
      <div class="demo-value">表单值：{{ basicForm }}</div>
      <div class="demo-value">查询参数：{{ basicParams || '未触发' }}</div>
    </a-card>

    <!-- 按钮呈现形式 -->
    <a-card
      title="按钮呈现形式"
      class="ad-search-demo__card"
    >
      <div class="demo-section">
        <div class="demo-section-title">默认（actionsLayout=auto）：单行表单自动 inline，查询 / 重置右侧同一行并排</div>
        <AdSearch
          v-model="btnForm1"
          :query-list="btnList"
        />
      </div>

      <div class="demo-section">
        <div class="demo-section-title">left 插槽：操作区前置自定义按钮（导出、新增等）</div>
        <AdSearch
          v-model="btnForm2"
          :query-list="btnList"
          @query="onSimpleQuery"
        >
          <template #left>
            <a-button
              status="warning"
              @click="onExport"
            >
              <template #icon>
                <icon-download />
              </template>
              导出
            </a-button>
          </template>
        </AdSearch>
      </div>

      <div class="demo-section">
        <div class="demo-section-title">actions 插槽：完全自定义操作区（无图标 / 文字按钮，调 ref 方法）</div>
        <AdSearch
          v-model="btnForm3"
          :query-list="btnList"
          @query="onSimpleQuery"
          @reset-query="onSimpleReset"
        >
          <template #actions="{ search, reset }">
            <a-button
              type="primary"
              @click="search()"
            >搜索</a-button>
            <a-button
              type="outline"
              @click="reset()"
            >清空条件</a-button>
            <a-button
              type="text"
              @click="onAdvance"
            >高级筛选</a-button>
          </template>
        </AdSearch>
      </div>

      <div class="demo-section">
        <div class="demo-section-title">actionsLayout=stack：按钮右侧纵向堆叠，与表单行逐行对齐（适合多行表单）</div>
        <AdSearch
          v-model="btnForm4"
          :query-list="basicList"
          actions-layout="stack"
        />
      </div>

      <div class="demo-section">
        <div class="demo-section-title">actionsLayout=block：按钮组单独一行右对齐，表单项占满整行宽度</div>
        <AdSearch
          v-model="btnForm5"
          :query-list="btnList"
          actions-layout="block"
        />
      </div>
    </a-card>

    <!-- 表单布局写法 -->
    <a-card
      title="表单布局写法"
      class="ad-search-demo__card"
    >
      <div class="demo-section">
        <div class="demo-section-title">colSpan=8（默认）：一行三个</div>
        <AdSearch
          v-model="layoutForm1"
          :query-list="layoutList1"
        />
      </div>

      <div class="demo-section">
        <div class="demo-section-title">colSpan=6：一行四个</div>
        <AdSearch
          v-model="layoutForm2"
          :query-list="layoutList2"
          :col-span="6"
        />
      </div>

      <div class="demo-section">
        <div class="demo-section-title">colSpan=12：一行两个 + 单项 colSpan 覆盖（创建时间独占一行）</div>
        <AdSearch
          v-model="layoutForm3"
          :query-list="layoutList3"
          :col-span="12"
        />
      </div>

      <div class="demo-section">
        <div class="demo-section-title">colSpan=6 + 单项 colSpan=12 混排：创建时间占两格，一行 12+6+6</div>
        <AdSearch
          v-model="layoutForm5"
          :query-list="layoutList5"
          :col-span="6"
        />
      </div>

      <div class="demo-section">
        <div class="demo-section-title">showExpandBtn：表单超过 2 行才出现展开按钮，折叠保留 2 行；auto 模式下展开按钮与查询同在第一行</div>
        <AdSearch
          v-model="layoutForm4"
          :query-list="layoutList4"
          show-expand-btn
          @expand-change="onExpandChange"
        />
      </div>
    </a-card>

    <!-- 隐藏 label -->
    <a-card
      title="隐藏 label（默认隐藏）"
      class="ad-search-demo__card"
    >
      <div class="demo-section">
        <div class="demo-section-title">默认行为：不传 hideLabel，全部表单项 label 隐藏</div>
        <AdSearch
          v-model="labelForm1"
          :query-list="labelList1"
        />
      </div>

      <div class="demo-section">
        <div class="demo-section-title">单项 hideLabel: false：仅显示指定项 label（名称有 label，其余保持默认隐藏）</div>
        <AdSearch
          v-model="labelForm2"
          :query-list="labelList2"
        />
      </div>
    </a-card>
  </div>
  </AdMainContent>
</template>

<script setup lang="ts">
/**
 * AdSearch 查询筛选区演示：常规控件、按钮呈现形式、表单布局写法、隐藏 label
 */
import type { AdSearchItem, AdSearchModel, AdSearchQueryParams } from '@/types';
import '../../styles/demo.less';

defineOptions({ name: 'AdSearchDemo' });

// ====== 公共配置 ======

/** 级联选择数据源 */
const CITY_OPTIONS = [
  {
    value: '北京市',
    label: '北京市',
    children: [
      { value: '朝阳区', label: '朝阳区' },
      { value: '海淀区', label: '海淀区' }
    ]
  },
  {
    value: '上海市',
    label: '上海市',
    children: [
      { value: '黄浦区', label: '黄浦区' },
      { value: '徐汇区', label: '徐汇区' }
    ]
  }
];

const STATUS_OPTIONS = [
  { label: '启用', value: 1 },
  { label: '停用', value: 0 }
];

const NAME_ITEM: AdSearchItem = {
  title: '名称',
  key: 'name',
  component: { is: 'a-input', props: { placeholder: '请输入名称', maxLength: 50 } }
};

const STATUS_ITEM: AdSearchItem = {
  title: '状态',
  key: 'status',
  component: { is: 'ad-select', props: { placeholder: '请选择状态', optionList: STATUS_OPTIONS } }
};

const CITY_ITEM: AdSearchItem = {
  title: '城市',
  key: 'city',
  component: { is: 'a-cascader', props: { placeholder: '请选择城市', options: CITY_OPTIONS } }
};

const DATE_ITEM: AdSearchItem = {
  title: '创建日期',
  key: 'createDate',
  component: { is: 'a-date-picker', props: { placeholder: '请选择日期' } }
};

const RANGE_ITEM: AdSearchItem = {
  title: '创建时间',
  key: ['createTimeStart', 'createTimeEnd'],
  component: { is: 'a-range-picker', props: { showTime: true, format: 'YYYY-MM-DD HH:mm' } }
};

// ====== 常规查询表单 ======

const basicForm = ref<AdSearchModel>({});
const basicParams = ref<AdSearchQueryParams | null>(null);

const basicList = computed((): AdSearchItem[] => [
  NAME_ITEM,
  STATUS_ITEM,
  {
    title: '数量',
    key: 'count',
    component: { is: 'a-input-number', props: { placeholder: '请输入数量' } }
  },
  CITY_ITEM,
  DATE_ITEM,
  RANGE_ITEM
]);

const onBasicQuery = (params: AdSearchQueryParams) => {
  basicParams.value = params;
};

const onBasicReset = () => {
  basicParams.value = null;
};

// ====== 按钮呈现形式 ======

const btnForm1 = ref<AdSearchModel>({});
const btnForm2 = ref<AdSearchModel>({});
const btnForm3 = ref<AdSearchModel>({});
const btnForm4 = ref<AdSearchModel>({});
const btnForm5 = ref<AdSearchModel>({});

const btnList = computed((): AdSearchItem[] => [NAME_ITEM, STATUS_ITEM, RANGE_ITEM]);

const onSimpleQuery = (params: AdSearchQueryParams) => {
  Message.success(`查询参数：${JSON.stringify(params)}`);
};

const onSimpleReset = () => {
  Message.info('已重置');
};

const onExport = () => {
  Message.success('点击了导出');
};

const onAdvance = () => {
  Message.info('点击了高级筛选');
};

// ====== 表单布局写法 ======

const layoutForm1 = ref<AdSearchModel>({});
const layoutForm2 = ref<AdSearchModel>({});
const layoutForm3 = ref<AdSearchModel>({});
const layoutForm4 = ref<AdSearchModel>({});
const layoutForm5 = ref<AdSearchModel>({});

const layoutList1 = computed((): AdSearchItem[] => [NAME_ITEM, STATUS_ITEM, CITY_ITEM]);

const layoutList2 = computed((): AdSearchItem[] => [NAME_ITEM, STATUS_ITEM, CITY_ITEM, DATE_ITEM]);

const layoutList3 = computed((): AdSearchItem[] => [
  NAME_ITEM,
  STATUS_ITEM,
  { ...RANGE_ITEM, colSpan: 24 }
]);

const layoutList4 = computed((): AdSearchItem[] => [
  NAME_ITEM,
  STATUS_ITEM,
  CITY_ITEM,
  DATE_ITEM,
  RANGE_ITEM,
  {
    title: '关键词',
    key: 'keyword',
    component: { is: 'a-input', props: { placeholder: '请输入关键词' } }
  },
  {
    title: '备注',
    key: 'remark',
    component: { is: 'a-input', props: { placeholder: '请输入备注' } }
  }
]);

const layoutList5 = computed((): AdSearchItem[] => [
  { ...RANGE_ITEM, colSpan: 12 },
  NAME_ITEM,
  STATUS_ITEM
]);

const onExpandChange = (expanded: boolean) => {
  console.log('expand-change:', expanded);
};

// ====== 隐藏 label ======

const labelForm1 = ref<AdSearchModel>({});
const labelForm2 = ref<AdSearchModel>({});

const labelList1 = computed((): AdSearchItem[] => [NAME_ITEM, STATUS_ITEM, RANGE_ITEM]);

const labelList2 = computed((): AdSearchItem[] => [
  { ...NAME_ITEM, hideLabel: false },
  STATUS_ITEM,
  CITY_ITEM
]);
</script>

<style lang="less" scoped>
.ad-search-demo__card + .ad-search-demo__card {
  margin-top: 16px;
}
</style>
