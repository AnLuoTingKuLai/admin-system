<template>
  <!--
    分支优先级与历史一致：action > children 分组 > 普通叶子列
    （避免 type=action 且误带 children 时行为变化）
  -->
  <!-- 操作列：表头保持历史「仅文案 / 缺省操作」，不走 titleTooltip / 自定义表头 -->
  <a-table-column
    v-if="column.type === 'action'"
    v-bind="getColumnBindProps(column)"
  >
    <template #title>
      <span>{{ column.title || '操作' }}</span>
    </template>
    <template #cell="{ record, rowIndex }">
      <div class="ad-table-actions">
        <template
          v-for="(action, actionIndex) in getActions(
            column.actions,
            { record, rowIndex }
          )"
          :key="actionIndex"
        >
          <template v-if="isActionShow(action, { record, rowIndex })">
            <slot
              v-if="getActionSlotName(action, { record, rowIndex })"
              :name="getActionSlotName(action, { record, rowIndex })"
              :row="record"
              :column="column"
              :row-index="rowIndex"
              :action="action"
            />
            <component
              :is="getActionComponentProp(action, { record, rowIndex }, 'is')"
              v-else-if="getActionComponentProp(action, { record, rowIndex }, 'is')"
              :ref="(el: any) => setActionComponentRef(el, action, { record, rowIndex })"
              v-bind="getActionComponentProp(action, { record, rowIndex }, 'props')"
              :style="getActionComponentProp(action, { record, rowIndex }, 'style')"
              v-on="getActionComponentProp(action, { record, rowIndex }, 'on') || {}"
            >
              <template
                v-for="(value, sname) in getActionComponentProp(action, { record, rowIndex }, 'slots')"
                :key="sname"
                #[sname]="slotProps"
              >
                <component
                  :is="value"
                  v-bind="slotProps || {}"
                />
              </template>
            </component>
            <a-tooltip
              v-else
              :content="action.tooltip"
              :disabled="!action.tooltip"
            >
              <a-link
                :underline="false"
                :status="action.status || 'normal'"
                v-bind="getActionProps(action)"
                @click="onActionClick(action, { record, rowIndex })"
              >
                {{ action.text }}
              </a-link>
            </a-tooltip>
          </template>
        </template>
      </div>
    </template>
  </a-table-column>

  <!-- 分组列：递归 children；表头走统一 AdTableColumnTitle -->
  <a-table-column
    v-else-if="column.children && column.children.length > 0"
    v-bind="getValidProps(column)"
  >
    <template #title>
      <AdTableColumnTitle :column="column" />
    </template>
    <AdTableColumnItem
      v-for="(child, childIndex) in column.children"
      :key="child.dataIndex || childIndex"
      :column="child"
    >
      <!-- 透传所有的插槽 -->
      <template
        v-for="(_, slotName) in $slots"
        #[slotName]="slotProps"
      >
        <slot
          :name="slotName"
          v-bind="slotProps || {}"
        />
      </template>
    </AdTableColumnItem>
  </a-table-column>

  <!-- 普通叶子列：表头统一；单元格按 tag / slot / render / formatter 分支 -->
  <a-table-column
    v-else
    v-bind="getColumnBindProps(column)"
  >
    <template #title>
      <AdTableColumnTitle :column="column" />
    </template>

    <!-- 枚举 Tag 列：新增能力，按 dataIndex 取值交给 AdTag -->
    <template
      v-if="column.type === 'tag'"
      #cell="{ record }"
    >
      <AdTag
        :model-value="getCellValue(record, column)"
        :option-list="column.type === 'tag' ? column.config.optionList : []"
      />
    </template>

    <!-- 自定义插槽 / render（render 走 Arco 原生签名 { record, column, rowIndex }） -->
    <template
      v-else-if="column.slotName || column.render"
      #cell="{ record, rowIndex }"
    >
      <slot
        v-if="column.slotName"
        :name="column.slotName"
        :row="record"
        :column="column"
        :row-index="rowIndex"
      />
      <render-dom
        v-else
        :render="column.render"
        :data="{ record, column, rowIndex }"
      />
    </template>
    <!-- 普通文本列：先执行 formatter，再统一处理空值；无 dataIndex 的特殊列保持原行为 -->
    <template
      v-else-if="column.dataIndex"
      #cell="{ record, rowIndex }"
    >
      {{ formatData(column, { record, column, rowIndex }) }}
    </template>
  </a-table-column>
</template>

<script lang="ts">
/**
 * AdTableColumnItem：根据列配置递归渲染操作列、分组列与普通叶子列。
 * 分支优先级保持历史：action > children 分组 > 普通列；
 * 新增 type=tag 时在普通列单元格内用 config.optionList 驱动 AdTag；表头文案抽到 AdTableColumnTitle。
 */
import type { TableCellFormatterParams } from '../types';
import { RenderDom } from './renderDom';
import AdTag from '../../adTag/index.vue';
import AdTableColumnTitle from './adTableColumnTitle.vue';

export default defineComponent({
  name: 'AdTableColumnItem',
  components: {
    AdTag,
    RenderDom,
    AdTableColumnTitle
  },
  props: {
    column: {
      type: Object as PropType<any>,
      required: true
    }
  },
  setup () {
    // ====== 列属性 ======

    /**
     * 叶子列透传给 a-table-column 的默认属性。
     * 操作列默认居中、右侧固定；其余列默认开启 ellipsis / tooltip。
     */
    const getColumnBindProps = (column: any) => {
      if (column.type === 'action') {
        return {
          ellipsis: true,
          tooltip: true,
          align: 'center',
          fixed: 'right',
          ...getValidProps(column)
        };
      }
      return {
        ellipsis: true,
        tooltip: true,
        ...getValidProps(column)
      };
    };

    // 过滤掉自定义属性，将剩余属性作为原生属性透传给 a-table-column
    // show / settingKey / setHidAble 仅用于列设置面板；render 由 RenderDom 桥接；hidden 由组件层过滤消费；均不可落到 a-table-column 上
    const getValidProps = (col: any) => {
      const {
        type,
        actions,
        config,
        slotName,
        render,
        formatter,
        children,
        titleTooltip,
        titleTooltipType,
        show,
        settingKey,
        setHidAble,
        hidden,
        ...rest
      } = col;

      // 函数式 title 由 AdTableColumnTitle 调用；a-table-column 的 title 仅接受字符串，透传会触发类型告警
      if (typeof rest.title === 'function') {
        delete rest.title;
      }

      // 过滤掉值为 undefined 的属性，避免覆盖 v-bind 的默认回退值
      const validProps: any = {};
      for (const key in rest) {
        if (rest[key] !== undefined) {
          validProps[key] = rest[key];
        }
      }
      return validProps;
    };

    // ====== 操作列 ======

    // 获取操作列按钮列表
    const getActions = (actions: any, params: { record: any; rowIndex: number }) => {
      if (typeof actions === 'function') {
        return actions(params);
      }
      return actions || [];
    };

    // 透传给 a-link 的属性（排除内置字段、status、tooltip 和 undefined 值）
    const getActionProps = (action: any) => {
      const { text, show, onClick, status, tooltip, component, slotName, ...rest } = action;
      const props: any = {};
      Object.keys(rest).forEach((key) => {
        if (rest[key] !== undefined) {
          props[key] = rest[key];
        }
      });
      return props;
    };

    // 获取操作按钮组件配置项（支持函数形式）
    const getActionComponentProp = (
      action: any,
      params: { record: any; rowIndex: number },
      prop: string
    ) => {
      const value = action.component?.[prop];
      if (typeof value === 'function') {
        return value(params);
      }
      return value;
    };

    // 获取操作按钮插槽名称（支持函数形式）
    const getActionSlotName = (
      action: any,
      params: { record: any; rowIndex: number }
    ) => {
      if (action.slotName) return action.slotName;
      const slot = action.component?.slot;
      if (typeof slot === 'function') {
        return slot(params);
      }
      return slot;
    };

    // 设置操作按钮组件 ref（支持函数形式）
    const setActionComponentRef = (
      el: any,
      action: any,
      params: { record: any; rowIndex: number }
    ) => {
      const refFn = action.component?.ref;
      if (typeof refFn === 'function') {
        refFn(el, params);
      }
    };

    // 判断操作按钮是否显示
    const isActionShow = (action: any, params: { record: any; rowIndex: number }) => {
      if (action.show === undefined) return true;
      if (typeof action.show === 'function') {
        return action.show(params);
      }
      return !!action.show;
    };

    // 操作按钮点击
    const onActionClick = (action: any, params: { record: any; rowIndex: number }) => {
      if (typeof action.onClick === 'function') {
        action.onClick(params);
      }
    };

    // ====== Tag 列 ======

    /** 按 dataIndex 取单元格原始值，供 tag 列交给 AdTag 映射 */
    const getCellValue = (record: any, column: any) => {
      if (!column.dataIndex) return undefined;
      return record?.[column.dataIndex];
    };

    /** 普通文本列格式化：formatter 与 Arco render 共用行上下文，返回空值时统一展示 '-' */
    const formatData = (
      column: {
        dataIndex?: string;
        formatter?: (scope: TableCellFormatterParams) => string | number | null | undefined;
      },
      scope: TableCellFormatterParams
    ) => {
      const value = typeof column.formatter === 'function'
        ? column.formatter(scope)
        : getCellValue(scope.record, column);
      return value !== undefined && value !== null && value !== '' ? value : '-';
    };

    return {
      getColumnBindProps,
      getValidProps,
      getActions,
      getActionProps,
      getActionComponentProp,
      getActionSlotName,
      setActionComponentRef,
      isActionShow,
      onActionClick,
      getCellValue,
      formatData
    };
  }
});
</script>
