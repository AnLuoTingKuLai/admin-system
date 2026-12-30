<template>
  <!-- AdTableList 表格组件 -->
  <AdMainContent class="adTableListDemo">
    <!-- 顶部检索：用户名字模糊查询，状态精确筛选 -->
    <template #top>
      <AdSearch
        v-model="queryForm"
        card
        :query-list="QUERY_LIST"
        @query="onSearch"
        @reset-query="onReset"
      />
    </template>

    <!-- 用户列表：列宽、状态 tag 与操作列用于演示表格写法 -->
    <AdTableList
      ref="tableRef"
      :columns="DEMO_COLUMNS"
      :table-params="queryForm"
      :api="getDataApi"
      row-key="id"
    />
  </AdMainContent>
</template>

<script setup lang="ts">
/**
 * AdTableList 演示页：检索区 + 用户分页表格。
 * 用用户管理字段演示列宽、tag 和操作列；接口当前用 Promise 返回 mock。
 */
import type { DemoUserRow, GetDemoUserPageParams } from '@/api/types/demoUserApi';
import type { AdSearchItem, AdTagOption, TableColumns } from '@/components/common';
import {
  getDemoUserPage,
  postDemoUserDelete,
  postDemoUserToggleStatus,
  postDemoUserResetPassword
} from '@/api/modules/demoUserApi';

defineOptions({ name: 'AdTableListDemo' });

// ====== 类型定义 ======

/** 列表检索表单：空字符串表示未筛选 */
interface DemoUserQueryForm {
  userName: string;
  status: '' | 1 | 2;
}

// ====== 状态 ======

/** 检索表单，同时作为表格 tableParams */
const queryForm = ref<DemoUserQueryForm>({
  userName: '',
  status: ''
});

/** 表格实例，查询/重置时调用 reloadTableData 回到第一页 */
const tableRef = ref<{ reloadTableData: () => void; fetchTableData: () => void }>();

// ====== 常量 / 列配置 ======

/** Arco Select 直接复用枚举的 key / name 字段 */
const OPTION_FIELD_NAMES = { label: 'name', value: 'key' };

/** 用户状态：1=启用，2=停用 */
const STATUS_MAP_LIST: AdTagOption[] = [
  { key: 1, name: '启用', color: 'green' },
  { key: 2, name: '停用', color: 'red' }
];

/** 检索项：名字模糊，状态精确筛选 */
const QUERY_LIST: AdSearchItem[] = [
  {
    title: '用户名字',
    key: 'userName',
    component: {
      is: 'a-input',
      props: { placeholder: '请输入用户名字', allowClear: true }
    }
  },
  {
    title: '状态',
    key: 'status',
    component: {
      is: 'a-select',
      props: {
        placeholder: '请选择状态',
        options: STATUS_MAP_LIST,
        fieldNames: OPTION_FIELD_NAMES,
        allowClear: true
      }
    }
  }
];

/** 表格列：用户管理字段 + 右侧操作列 */
const DEMO_COLUMNS: TableColumns[] = [
  { title: '用户名字', dataIndex: 'userName', width: 120, ellipsis: true, tooltip: true },
  { title: '用户手机号', dataIndex: 'phone', width: 140 },
  { title: '登录账号', dataIndex: 'account', width: 140, ellipsis: true, tooltip: true },
  { title: '所属部门', dataIndex: 'deptName', width: 140, ellipsis: true, tooltip: true },
  { title: '角色', dataIndex: 'roleName', width: 120 },
  { title: '状态', dataIndex: 'status', width: 100, type: 'tag', config: { optionList: STATUS_MAP_LIST } },
  { title: '更新时间', dataIndex: 'updateTime', width: 180 },
  {
    title: '操作',
    type: 'action',
    width: 240,
    fixed: 'right',
    actions: ({ record }: { record: DemoUserRow }) => [
      {
        text: '编辑',
        onClick: () => Message.info(`编辑「${record.userName}」`)
      },
      {
        text: '重置密码',
        onClick: () => onResetPassword(record)
      },
      {
        text: record.status === 1 ? '停用' : '启用',
        status: record.status === 1 ? 'warning' : 'success',
        onClick: () => onToggleStatus(record)
      },
      {
        text: '删除',
        status: 'danger',
        onClick: () => onDelete(record)
      }
    ]
  }
];

// ====== 数据加载 ======

/**
 * 供 AdTableList 调用的分页查询。
 * 组件会把 page / pageSize 与检索表单合并后传入。
 */
const getDataApi = (params: GetDemoUserPageParams) => {
  return getDemoUserPage({
    page: params.page || 1,
    pageSize: params.pageSize || 20,
    userName: params.userName,
    status: params.status
  });
};

// ====== 事件处理 ======

/** 等检索表单同步到 tableParams 后再拉列表，避免重置时仍带上一次关键词 */
const reloadTable = async () => {
  await nextTick();
  tableRef.value?.reloadTableData();
};

/** 执行查询并回到第一页 */
const onSearch = () => {
  reloadTable();
};

/** 重置检索条件并重新拉列表 */
const onReset = () => {
  queryForm.value = {
    userName: '',
    status: ''
  };
  reloadTable();
};

/** 重置密码确认后提示成功，演示环境不改列表数据 */
const onResetPassword = (row: DemoUserRow) => {
  Modal.confirm({
    title: '重置密码',
    content: `确认重置“${row.userName}”的登录密码吗？`,
    onOk: async () => {
      await postDemoUserResetPassword(row.id);
      Message.success('密码已重置');
    }
  });
};

/** 启停用后停留当前页刷新，避免演示数据被重置回第一页 */
const onToggleStatus = async (row: DemoUserRow) => {
  // 接口会直接改 mock 行状态，提示文案按切换前状态判断
  const wasEnabled = row.status === 1;
  await postDemoUserToggleStatus(row.id);
  Message.success(wasEnabled ? '已停用' : '已启用');
  tableRef.value?.fetchTableData();
};

/** 删除确认后刷新当前页 */
const onDelete = (row: DemoUserRow) => {
  Modal.confirm({
    title: '删除用户',
    content: `删除后不可恢复，确认删除“${row.userName}”吗？`,
    okText: '确认删除',
    okButtonProps: { status: 'danger' },
    onOk: async () => {
      await postDemoUserDelete(row.id);
      Message.success('删除成功');
      tableRef.value?.fetchTableData();
    }
  });
};
</script>
