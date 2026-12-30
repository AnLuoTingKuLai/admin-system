<template>
  <!-- 工具栏：刷新、尺寸调整、列设置入口 -->
  <div
    v-if="showToolbar"
    class="ad-table-toolbar"
  >
    <a-tooltip content="刷新">
      <a-button
        size="small"
        @click="onRefresh"
      >
        <template #icon>
          <icon-refresh />
        </template>
      </a-button>
    </a-tooltip>
    <a-dropdown @select="onSizeChange">
      <a-tooltip content="尺寸">
        <a-button size="small">
          <template #icon>
            <icon-line-height />
          </template>
        </a-button>
      </a-tooltip>
      <template #content>
        <a-doption
          v-for="item in TABLE_SIZE_OPTIONS"
          :key="item.value"
          :value="item.value"
          :active="item.value === tableSize"
        >
          {{ item.label }}
        </a-doption>
      </template>
    </a-dropdown>
    <a-popover
      trigger="click"
      position="br"
      content-class="ad-table-setting"
    >
      <a-tooltip content="列设置">
        <a-button size="small">
          <template #icon>
            <icon-settings />
          </template>
        </a-button>
      </a-tooltip>
      <template #content>
        <!--
          columnSettingEpoch：重置后递增，强制销毁并重建 draggable。
          避免 Popover/Teleport 内 Sortable 仍持有旧 vnode，触发 emitsOptions 空引用。
        -->
        <div class="ad-table-setting__panel">
          <vue-draggable
            v-if="!hasGroupedHeader"
            :key="columnSettingEpoch"
            :model-value="columnsOptions"
            item-key="settingKey"
            handle=".ad-table-setting__handle"
            :move="onColumnDragMove"
            @update:model-value="onColumnsOptionsUpdate"
            @end="onColumnSettingChange"
          >
            <template #item="{ element }">
              <div class="ad-table-setting__item">
                <span
                  class="ad-table-setting__handle"
                  :class="{ 'ad-table-setting__handleOff': element.setHidAble === false }"
                >
                  <icon-drag-dot-vertical />
                </span>
                <a-checkbox
                  v-model:model-value="element.show"
                  :disabled="element.setHidAble === false"
                  @change="onColumnSettingChange"
                >
                  {{ element.title || element.dataIndex }}
                </a-checkbox>
              </div>
            </template>
          </vue-draggable>
          <!-- 分组表头不支持拖拽排序：只给静态勾选，不渲染 draggable 与拖拽手柄 -->
          <template v-else>
            <div
              v-for="element in columnsOptions"
              :key="element.settingKey"
              class="ad-table-setting__item"
            >
              <a-checkbox
                v-model:model-value="element.show"
                :disabled="element.setHidAble === false"
                @change="onColumnSettingChange"
              >
                {{ element.title || element.dataIndex }}
              </a-checkbox>
            </div>
          </template>
        </div>
        <a-divider :margin="6" />
        <a-row justify="center">
          <a-button
            type="primary"
            size="small"
            long
            @click="resetColumns"
          >
            重置
          </a-button>
        </a-row>
      </template>
    </a-popover>
  </div>
</template>

<script setup lang="ts">
/**
 * AdTableToolbar：承接 ad-table-list 顶部工具栏（刷新、尺寸调整、列设置）。
 * 对外接收列设置与表格尺寸状态，刷新与列设置交互继续交由父组件处理。
 */
import type { TableColumns, TableSize } from '../types';
import VueDraggable from 'vuedraggable';

// ====== 类型定义 ======
/** TableColumns 为联合类型，用交叉扩展 show / settingKey，不可 interface extends */
type ColumnOption = TableColumns & { show: boolean; settingKey: string };

/** 尺寸调整选项 */
const TABLE_SIZE_OPTIONS: { label: string; value: TableSize }[] = [
  { label: '迷你', value: 'mini' },
  { label: '偏小', value: 'small' },
  { label: '默认', value: 'medium' },
  { label: '偏大', value: 'large' }
];

interface Props {
  showToolbar: boolean;
  hasGroupedHeader: boolean;
  columnsOptions: ColumnOption[];
  /** 重置计数：变化时重建 draggable，避免与旧列表 vnode 错位 */
  columnSettingEpoch?: number;
  /** 表格尺寸，由父组件持有并作用于 a-table */
  tableSize?: TableSize;
}

type Emits = {
  (e: 'reset-columns'): void;
  (e: 'update:columns-options', columnsOptions: ColumnOption[]): void;
  (e: 'column-setting-change'): void;
  (e: 'update:table-size', size: TableSize): void;
  (e: 'refresh'): void;
};

// ====== Props / Emits ======
const props = withDefaults(defineProps<Props>(), {
  columnSettingEpoch: 0,
  tableSize: 'medium'
});

const emit = defineEmits<Emits>();

// ====== 事件处理 ======
const resetColumns = () => {
  emit('reset-columns');
};

const onRefresh = () => {
  emit('refresh');
};

const onSizeChange = (size: unknown) => {
  emit('update:table-size', size as TableSize);
};

const onColumnSettingChange = () => {
  emit('column-setting-change');
};

const onColumnsOptionsUpdate = (columnsOptions: ColumnOption[]) => {
  emit('update:columns-options', columnsOptions);
};

// 锁定列（操作列及显式 setHidAble=false 的列）自身不可拖动；
// 任何拖放不得改变锁定列的下标（含把其他列塞到操作列之后）
const onColumnDragMove = (evt: {
  draggedContext: { index: number; element: ColumnOption; futureIndex: number };
}) => {
  const list = props.columnsOptions;
  const from = evt.draggedContext.index;
  const moved = list[from];
  if (!moved || moved.setHidAble === false) return false;

  // 模拟拖放完成后的顺序（futureIndex 为被拖列在最终列表中的下标）
  const rest = list.filter((_, index) => index !== from);
  const futureIndex = Math.min(evt.draggedContext.futureIndex, rest.length);
  const after = [...rest.slice(0, futureIndex), moved, ...rest.slice(futureIndex)];

  const lockedIndexes = (cols: ColumnOption[]) => cols.map((col, index) => (col.setHidAble === false ? index : -1)).filter((index) => index >= 0);
  const before = lockedIndexes(list);
  const next = lockedIndexes(after);
  return before.length === next.length && before.every((value, index) => value === next[index]);
};
</script>

<style scoped lang="less">
</style>

<style lang="less">
// 列设置面板样式：a-popover 挂载到 body，scoped 样式不生效，以 content-class 限定作用域
.ad-table-setting {
  // 列数较多时内部滚动，避免弹层超出视口
  &__panel {
    max-height: 320px;
    overflow-y: auto;
    padding-right: 4px;
  }

  &__item {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 2px 0;
  }

  // 拖拽手柄：悬停显示移动光标，提示可拖拽排序
  &__handle {
    display: inline-flex;
    align-items: center;
    cursor: move;
    color: var(--color-text-3);
  }

  // 锁定列手柄：禁用光标并弱化，提示不可拖拽
  &__handleOff {
    cursor: not-allowed;
    color: var(--color-text-4);
  }
}
</style>
