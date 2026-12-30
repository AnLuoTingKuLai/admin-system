<template>
  <!-- 表格列表：工具栏 + 表格主体，数据请求和分页逻辑保留在当前组件 -->
  <div class="ad-table-list">
    <!-- 顶部操作栏：左中右三段布局，右侧先显示列设置再显示业务操作 -->
    <div
      v-if="showTableBar"
      class="ad-table-bar"
    >
      <div class="ad-table-bar__left">
        <slot name="barLeft" />
      </div>
      <div class="ad-table-bar__right">
        <slot name="barRight" />
        <AdTableToolbar
          :columns-options="columnsOptions"
          :table-size="tableSize"
          :show-toolbar="showToolbar"
          :has-grouped-header="hasGroupedHeader"
          :column-setting-epoch="columnSettingEpoch"
          @update:columns-options="onColumnsOptionsUpdate"
          @update:table-size="tableSize = $event"
          @reset-columns="resetColumns"
          @column-setting-change="onColumnSettingChange"
          @refresh="fetchTableData"
        />
      </div>
    </div>

    <!-- 表格主体：Arco Table、空状态、分页插槽与列渲染 -->
    <div
      ref="tableWrapperRef"
      class="ad-table"
      :style="emptyStyle"
    >
      <a-table
        ref="tableRef"
        v-bind="$attrs"
        :data="dataList"
        :scroll="data.scroll"
        :size="tableSize"
        :table-layout-fixed="true"
        :column-resizable="true"
        :pagination="showPagination ? tablePagination : false"
        :loading="data.loading"
        :row-class="rowClass"
        @page-change="onPageChange"
        @page-size-change="changePageCount"
        @sorter-change="onSorterChange"
      >
        <template #empty>
          <!-- 失败态：接口异常时与空白态区分，提供重试 -->
          <div
            v-if="data.loadError"
            class="ad-table-empty"
          >
            <a-empty
              class="ad-table-empty__error"
              :img-src="loadFailedImage"
            >
              <!-- Arco Empty 默认插槽会覆盖 description，文案与重试按钮需一并写在插槽内 -->
              <div>加载失败，请重试</div>
              <a-button
                type="primary"
                @click="fetchTableData"
              >重试</a-button>
            </a-empty>
          </div>
          <!-- 空白态：无数据 -->
          <div
            v-else
            class="ad-table-empty"
          >
            <a-empty
              class="ad-table-empty__no-search-result"
              :img-src="noSearchResultImage"
              :description="emptyText || undefined"
            />
          </div>
        </template>
        <template #pagination-left>
          <!-- showTotal 不支持自定义文案，总数文案用插槽保持「共 x 条结果」 -->
          <div class="ad-table-pagination-total">共 {{ data.pagination.total }} 条结果</div>
        </template>
        <template #columns>
          <template
            v-for="(column, columnIndex) in formatColumns"
            :key="column.settingKey || column.dataIndex || column.columnIndex || columnIndex"
          >
            <AdTableColumnItem :column="column">
              <!-- 业务列插槽：继续按原 slot名透传给列组件 -->
              <template
                v-for="(_, slotName) in columnSlots"
                #[slotName]="slotProps"
              >
                <slot
                  :name="slotName"
                  v-bind="slotProps || {}"
                />
              </template>
            </AdTableColumnItem>
          </template>
        </template>
      </a-table>
    </div>
  </div>
</template>

<script lang="ts" setup>
/**
 * ad-table 表格
 * @description ad-table 支持全部table参数。api 分页请求与 data 直入二选一：传 data 时组件不发请求，适合无分页快照表（配 showPagination:false 使用）
 * @tutorial https://arco.design/vue/component/table
 * @property {TableColumns[]} columns 表格列配置
 * @property {Object} tableParams 查询参数
 * @property {Function} api 查询接口（分页信封或数组均可）
 * @property {Array} data 数据源直入，传入后 api 失效
 * @property {Boolean} initApi 判断初始化是否发送列表请求
 * @example ad-table-list ref="adTable" :columns="columns" :api="getPlatTicketOrderPage" :table-params="tableData.params" ></ad-table-list>
 */
import type { TableColumns, TableListResult, TablePagination, TableSize } from './types';
import { cloneDeep } from 'lodash-es';
import loadFailedImage from '@/assets/images/icon/loadFailed.svg';
import noSearchResultImage from '@/assets/images/icon/noSearchResult.svg';
import './style/index.less';
import AdTableToolbar from './components/adTableToolbar.vue';
import AdTableColumnItem from './components/adTableColumnItem.vue';

type Emits = {
  (e: 'sorter-change', dataIndex: string, direction: string): void;
};

const emit = defineEmits<Emits>();
interface Props {
  columns: TableColumns[];
  tableParams?: Record<string, unknown>;
  api?(params: Record<string, unknown> | unknown): Promise<unknown> | unknown;
  // 数据源直入（无分页快照表）：传入后组件不发请求，表格数据完全由该数组驱动，与 api 二选一
  data?: Record<string, unknown>[];
  // 是否一开始就发送api
  initApi?: boolean;
  pageSizeOptions?: number[];
  pageSize?: number;
  // 是否展示每页条数切换；固定页长的列表可关闭
  showPageSize?: boolean;
  // 列设置本地缓存 key；不传时按列 dataIndex 自动生成默认 key，缓存默认生效
  columnSettingKey?: string;
  /**
   * 列设置是否写入 localStorage。
   * false：仅当前页会话内生效，刷新/重新进入恢复默认列（不读不写缓存）。
   */
  columnSettingPersist?: boolean;
  // 是否显示右上角工具栏（刷新、尺寸调整、列设置），默认 true；barLeft/barRight 插槽存在时顶部栏不受此开关影响
  showToolbar?: boolean;
  // 是否显示分页，默认 true
  showPagination?: boolean;
  // 空白态文案，不传时展示 Arco Empty 默认「暂无数据」
  emptyText?: string;
  // 行类名函数
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  rowClass?: string | ((record: any, index: number) => string);
}

const props = withDefaults(defineProps<Props>(), {
  columns: () => [],
  tableParams: () => {
    return {};
  },
  data: undefined,
  api: undefined,
  initApi: true,
  pageSizeOptions: () => {
    return [10, 20, 30, 50, 100, 200];
  },
  pageSize: 20,
  showPageSize: true,
  columnSettingKey: '',
  columnSettingPersist: true,
  showToolbar: true,
  showPagination: true,
  emptyText: undefined,
  rowClass: undefined
});

interface TableDataType {
  pagination: TablePagination;
  scroll: Record<string, unknown>;
  // 行数据结构由业务方自定，组件内不约束字段
  dataList: Record<string, unknown>[];
  // 请求中：阻止重复操作感知，驱动表格 loading
  loading: boolean;
  // 最近一次列表请求是否失败：驱动空态切换为失败态
  loadError: boolean;
  isInitDataList: boolean;
}
// 基础参数
const data = reactive<TableDataType>({
  scroll: { y: '100%', minWidth: '100%' },
  pagination: {
    current: 1,
    pageSize: props.pageSize,
    total: 0,
    pageCount: 0,
    size: 'small'
  },
  dataList: [],
  loading: false,
  loadError: false,
  isInitDataList: false
});
const tableRef = ref();
// 表格尺寸：由工具栏尺寸调整驱动，支持本地缓存
const tableSize = ref<TableSize>('medium');
const TABLE_SIZE_VALUES: TableSize[] = ['mini', 'small', 'medium', 'large'];
const slots = useSlots();
const tableWrapperRef = ref<HTMLElement>();
const emptyContentWidth = ref(0);
let tableResizeObserver: ResizeObserver | null = null;

// 传给 a-table 的分页配置：基于 Arco 自带分页，每页条数切换走内置 showPageSize
const tablePagination = computed(() => ({
  ...data.pagination,
  showPageSize: props.showPageSize,
  pageSizeOptions: props.pageSizeOptions
}));

// 有效数据源：data 直入模式用外部数组，否则用 api 请求到的分页数据
const dataList = computed(() => props.data ?? data.dataList);

// 列设置：控制列的显示/隐藏与排序（TableColumns 为联合类型，用交叉扩展 show）
// settingKey：无 dataIndex 的操作列等也必须有稳定唯一键，供拖拽与 v-for 使用
type ColumnOption = TableColumns & { show: boolean; settingKey: string };
const columnsOptions = ref<ColumnOption[]>([]);
// 重置后递增，强制重建列设置面板内的 draggable，避免 Sortable 与旧 vnode 脱节
const columnSettingEpoch = ref(0);

const hasGroupedHeader = computed(() => {
  return props.columns.some((col: TableColumns & { children?: unknown[] }) => col.children && col.children.length > 0);
});

const storageKey = computed(() => {
  if (props.columnSettingKey) {
    return `ad-table-setting-${props.columnSettingKey}`;
  }
  // 未传 key 时，根据列 dataIndex 生成默认 key，使缓存默认生效
  const key = props.columns
    .filter((col) => col.dataIndex)
    .map((col) => col.dataIndex)
    .join('-');
  return key ? `ad-table-setting-${key}` : '';
});

// 尺寸为全局偏好：所有表格共用同一份缓存，不按单表区分
const TABLE_SIZE_STORAGE_KEY = 'ad-table-size';

// 读取本地缓存的表格尺寸（非法值按未缓存处理）
const getStoredTableSize = (): TableSize | null => {
  const stored = localStorage.getItem(TABLE_SIZE_STORAGE_KEY) as TableSize | null;
  return stored && TABLE_SIZE_VALUES.includes(stored) ? stored : null;
};

/**
 * 生成列设置面板用的稳定唯一键。
 * 操作列等常无 dataIndex，不能用 dataIndex 当 vuedraggable item-key，否则重置时重复 key 会把组件树打坏。
 */
const getColumnSettingKey = (col: TableColumns, index: number) => {
  if (col.dataIndex != null && col.dataIndex !== '') {
    return String(col.dataIndex);
  }
  if (col.columnIndex != null && col.columnIndex !== '') {
    return String(col.columnIndex);
  }
  return `__col_${index}`;
};

// 读取本地缓存的列设置（columnSettingPersist=false 时不读，保证刷新恢复默认）
const getStoredColumns = (): Partial<ColumnOption>[] | null => {
  if (!props.columnSettingPersist || !storageKey.value) return null;
  try {
    const stored = localStorage.getItem(storageKey.value);
    return stored ? JSON.parse(stored) : null;
  } catch (e) {
    return null;
  }
};

// 保存列设置到本地缓存（仅会话生效的表格跳过落盘）
const storeColumns = () => {
  if (!props.columnSettingPersist || !storageKey.value) return;
  localStorage.setItem(
    storageKey.value,
    JSON.stringify(
      columnsOptions.value.map((col) => ({
        dataIndex: col.dataIndex,
        settingKey: col.settingKey,
        show: col.show
      }))
    )
  );
};

// 根据 props.columns 初始化列设置
// useStorage：是否读取本地缓存；重置列时传 false，回到默认列
// 操作列永远排在最后：初始化、缓存恢复、列配置变更统一在此收口
const pinActionLast = (cols: ColumnOption[]) => [
  ...cols.filter((col) => col.type !== 'action'),
  ...cols.filter((col) => col.type === 'action')
];

const initColumnsOptions = (useStorage = false) => {
  const baseColumns = cloneDeep(props.columns).map((col: TableColumns, index: number) => ({
    ...col,
    show: true,
    // 操作列默认不允许取消勾选；列配置显式传 setHidAble 时以配置为准
    setHidAble: col.setHidAble ?? col.type !== 'action',
    settingKey: getColumnSettingKey(col, index)
  })) as ColumnOption[];

  const stored = useStorage ? getStoredColumns() : null;
  if (stored && stored.length) {
    // 按缓存顺序和显示状态恢复；优先 settingKey，兼容旧缓存仅有 dataIndex
    const ordered: ColumnOption[] = [];
    const usedSettingKeys = new Set<string>();
    stored.forEach((item) => {
      const found = baseColumns.find((col) => {
        if (item.settingKey) {
          return col.settingKey === item.settingKey;
        }
        // 旧缓存无 settingKey：仅用 dataIndex 匹配，避免无 dataIndex 列互相误匹配
        if (item.dataIndex == null || item.dataIndex === '') {
          return false;
        }
        return col.dataIndex === item.dataIndex;
      });
      if (found && !usedSettingKeys.has(found.settingKey)) {
        // setHidAble=false 的列强制显示：防止旧缓存存了 show=false 后在禁用状态下永远藏住
        ordered.push({ ...found, show: found.setHidAble === false ? true : (item.show ?? true) });
        usedSettingKeys.add(found.settingKey);
      }
    });
    // 追加新增列 / 旧缓存未覆盖的列
    baseColumns.forEach((col) => {
      if (!usedSettingKeys.has(col.settingKey)) {
        ordered.push(col);
      }
    });
    columnsOptions.value = pinActionLast(ordered);
  } else {
    columnsOptions.value = pinActionLast(baseColumns);
  }
};

// 用户调整列设置后触发保存
const onColumnSettingChange = () => {
  storeColumns();
};

// 拖拽排序结果：操作列永远排在最后（守卫之外的最终兜底），展示顺序即时生效
const onColumnsOptionsUpdate = (options: ColumnOption[]) => {
  columnsOptions.value = pinActionLast(options);
};

// 重置列设置：清缓存并重建选项；递增 epoch 让面板内 draggable 重新挂载
const resetColumns = () => {
  if (storageKey.value) {
    localStorage.removeItem(storageKey.value);
  }
  initColumnsOptions();
  columnSettingEpoch.value += 1;
};

// 业务隐藏求值：布尔直读，函数形式在列配置变化时调用（列级判断，无行上下文）
const resolveHidden = (col: ColumnOption): boolean =>
  typeof col.hidden === 'function' ? !!col.hidden() : !!col.hidden;

// 过滤后的列（用于渲染）：用户列设置 show + 业务 hidden 双重过滤
const formatColumns = computed(() => {
  return columnsOptions.value.filter((col) => col.show && !resolveHidden(col));
});

/**
 * 当前实际展示的列字段（dataIndex）数组：与表头渲染同口径（列设置显隐 + 业务 hidden 过滤），
 * 分组列拍平取叶子；无 dataIndex 的列（如操作列）自动剔除。供导出 fields 等场景使用
 */
const getVisibleColumnFields = (): string[] => {
  return formatColumns.value
    .flatMap((col) => (col.children?.length ? col.children : [col]))
    .map((col) => col.dataIndex)
    .filter((field): field is string => typeof field === 'string' && field.length > 0);
};

// 组件自身占用的插槽名：不透传给列组件，避免列 slotName 撞名时串台
const RESERVED_SLOT_NAMES = new Set(['empty', 'pagination-left', 'columns', 'barLeft', 'barRight']);
const columnSlots = computed(() => {
  return Object.fromEntries(
    Object.entries(slots).filter(([slotName]) => !RESERVED_SLOT_NAMES.has(slotName))
  );
});

const showTableBar = computed(() => {
  return Boolean(
    props.showToolbar ||
    slots.barLeft ||
    slots.barRight
  );
});

const emptyStyle = computed(() => {
  if (!emptyContentWidth.value) {
    return {};
  }
  return {
    '--ad-table-empty-width': `${emptyContentWidth.value}px`
  };
});

const updateEmptyContentWidth = () => {
  emptyContentWidth.value = tableWrapperRef.value?.clientWidth || 0;
};

// 初始化列设置：直接读取本地缓存，首帧即为用户缓存的列状态
initColumnsOptions(true);
onMounted(() => {
  // 恢复本地缓存的表格尺寸
  tableSize.value = getStoredTableSize() ?? 'medium';
  updateEmptyContentWidth();
  if (typeof ResizeObserver !== 'undefined' && tableWrapperRef.value) {
    tableResizeObserver = new ResizeObserver(updateEmptyContentWidth);
    tableResizeObserver.observe(tableWrapperRef.value);
  } else {
    window.addEventListener('resize', updateEmptyContentWidth);
  }
});

onBeforeUnmount(() => {
  tableResizeObserver?.disconnect();
  window.removeEventListener('resize', updateEmptyContentWidth);
});

watch(
  () => props.columns,
  () => {
    // 列配置被动变化（权限/字典异步返回、Tab 切换增删列）时合并本地缓存：
    // 保留用户已调的顺序与显示状态，新增列追加到末尾；用户设置每次变更即落盘，合并不会丢设置
    initColumnsOptions(true);
  },
  { deep: true }
);

// 尺寸调整后写入本地缓存（全局生效，所有表格共用）
watch(tableSize, (size) => {
  localStorage.setItem(TABLE_SIZE_STORAGE_KEY, size);
});

watch(
  () => props.pageSize,
  (newSize) => {
    if (newSize && data.pagination.pageSize !== newSize) {
      data.pagination.pageSize = newSize;
      reloadTableData();
    }
  }
);

let requestSerial = 0;

// 获取分页数据
const fetchTableData = async () => {
  // data 直入模式不发请求，数据完全由外部数组驱动
  if (props.data) return;
  if (!props.api) return;
  // initApi 传入false初始化不请秋列表
  if (!props.initApi && !data.isInitDataList) {
    data.isInitDataList = true;
    return;
  }
  const currentRequestSerial = ++requestSerial;
  data.loading = true;
  // 新请求开始时清失败态，避免 loading 期间仍显示失败空态
  data.loadError = false;
  const { pageSize, current } = data.pagination;
  // 请求参数：页码 page + 每页条数 pageSize，与 tableParams 合并后交给 api
  const params: Record<string, unknown> = {
    ...props.tableParams,
    pageSize,
    page: current
  };
  try {
    const res = (await props.api(params)) as TableListResult | Record<string, unknown>[];
    if (currentRequestSerial !== requestSerial) return;
    data.dataList = [];
    if (Array.isArray(res)) {
      data.dataList = res;
      data.pagination.total = res.length;
    } else {
      // 分页对象：列表取 data，总数/页码/每页条数对齐后端 total / page / page_size
      data.dataList = res.data || [];
      data.pagination.total = typeof res.total === 'number' ? res.total : data.dataList.length;
      if (typeof res.page === 'number' && res.page > 0) {
        data.pagination.current = res.page;
      }
      if (typeof res.page_size === 'number' && res.page_size > 0) {
        data.pagination.pageSize = res.page_size;
      }
    }
    data.pagination.pageCount = Math.ceil(
      data.pagination.total / data.pagination.pageSize
    );
    // 有数据但是接口返回 空数据 说明当前分页数量比页面设计数大
    if (data.pagination.total !== 0 && data.dataList.length === 0) {
      if (data.pagination.current > data.pagination.pageCount) {
        data.pagination.current = data.pagination.pageCount;
        await fetchTableData();
      }
    }
  } catch (err) {
    if (currentRequestSerial !== requestSerial) return;
    data.dataList = [];
    data.pagination.total = 0;
    data.pagination.pageCount = 0;
    // 标记失败，空态展示重试，而非静默空白
    data.loadError = true;
  } finally {
    if (currentRequestSerial === requestSerial) {
      data.loading = false;
    }
  }
};
const reloadTableData = () => {
  data.pagination.current = 1;
  fetchTableData();
};
// 设置分页参数（不自动发请求，常与 fetchTableData 配合用于恢复历史页码）
const setPagination = (page: number, pageSize?: number) => {
  data.pagination.current = page;
  if (pageSize != null) {
    data.pagination.pageSize = pageSize;
  }
};
// 切换分页页码
const onPageChange = (page: number) => {
  data.pagination.current = page;
  fetchTableData();
};
// 切换每页条数
const changePageCount = (pageSize: unknown) => {
  data.pagination.pageSize = pageSize as number;
  data.pagination.current = 1;
  fetchTableData();
};
// 排序变化
const onSorterChange = (dataIndex: string, direction: string) => {
  emit('sorter-change', dataIndex, direction);
};

// 请求数据
fetchTableData();

defineExpose({
  reloadTableData,
  fetchTableData,
  setPagination,
  getVisibleColumnFields,
  data,
  tableRef
});
</script>
