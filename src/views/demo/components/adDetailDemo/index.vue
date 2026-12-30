<template>
  <!-- AdDetail 详情组件 -->
  <AdMainContent>
    <a-card
      title="AdDetail 详情组件"
      class="adDetailDemo"
    >
      <!-- 用户详情：基础字段，并补充用户信息附件 -->
      <AdDetail
        :data="detail"
        :groups="DETAIL_GROUPS"
        :column="2"
        :label-style="{ width: '130px' }"
      >
        <!-- 用户信息附件：只读附件列表，关闭预览、保留下载 -->
        <template #userFileSlot="{ value }">
          <AdFileList
            :list="value || []"
            :show-preview="false"
            :type-map="{ userInfo: '用户资料' }"
          />
        </template>
      </AdDetail>
    </a-card>
  </AdMainContent>
</template>

<script setup lang="ts">
/**
 * AdDetail 详情组件演示：按用户档案展示只读字段。
 * 基础信息覆盖 text / tag；用户信息附件用 slot 挂 AdFileList。
 */
import type { AdDetailGroup, AdFileItem, AdTagOption } from '@/components/common';
import { AdFileList } from '@/components/common';
import sampleDocxUrl from '../../assets/sample.docx?url';
import sampleXlsxUrl from '../../assets/sample.xlsx?url';

defineOptions({ name: 'AdDetailDemo' });

// ====== 常量 / 配置 ======

/** 用户状态：1=启用，2=停用 */
const STATUS_MAP_LIST: AdTagOption[] = [
  { key: 1, name: '启用', color: 'green' },
  { key: 2, name: '停用', color: 'red' }
];

// ====== 状态 ======

/** 演示用用户详情；field 按顶层键取值，不解析点路径 */
const detail = reactive({
  userName: '张三',
  phone: '13800138001',
  account: 'zhangsan',
  deptName: '产品部',
  roleName: '管理员',
  // 演示启用态，与列表默认状态一致
  status: 1,
  updateTime: '2026-08-04 09:30:00',
  userFileList: [
    {
      id: 1,
      fileName: '身份证明.pdf',
      url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      fileSuffix: '.pdf',
      fileSize: 2048576,
      uploaderName: '张三',
      uploadTime: '2026-08-01 14:22',
      type: 'userInfo'
    },
    {
      id: 2,
      fileName: '入职资料.docx',
      url: sampleDocxUrl,
      fileSuffix: '.docx',
      fileSize: 30720,
      uploaderName: '李四',
      uploadTime: '2026-08-02 09:10',
      type: 'userInfo'
    },
    {
      id: 3,
      fileName: '账号开通表.xlsx',
      url: sampleXlsxUrl,
      fileSuffix: '.xlsx',
      fileSize: 51200,
      uploaderName: '王五',
      uploadTime: '2026-08-03 11:05',
      type: 'userInfo'
    }
  ] as AdFileItem[]
});

// ====== 分组配置 ======

/** 基础信息用用户字段；用户信息附件单独成组 */
const DETAIL_GROUPS: AdDetailGroup[] = [
  {
    name: 'basic',
    title: '基础信息',
    items: [
      { field: 'userName', label: '用户名字' },
      { field: 'phone', label: '用户手机号' },
      { field: 'account', label: '登录账号' },
      { field: 'deptName', label: '所属部门' },
      { field: 'roleName', label: '角色' },
      { field: 'status', label: '状态', type: 'tag', config: { optionList: STATUS_MAP_LIST } },
      { field: 'updateTime', label: '更新时间' }
    ]
  },
  {
    name: 'userFile',
    title: '用户信息附件',
    items: [
      { field: 'userFileList', label: '附件', span: 2, slot: 'userFileSlot' }
    ]
  }
];
</script>
