<template>
  <!-- 部门树选择：内部加载 getDeptTree、搜索过滤，外部仅 v-model 绑定部门 ID -->
  <a-spin
    :loading="loading"
    class="deptTreeSelect__spin"
  >
    <!-- 默认父子联动（勾选上级自动带出下级）；调用方透传 tree-check-strictly 可关闭联动 -->
    <a-tree-select
      v-model="modelValue"
      :tree-check-strictly="false"
      v-bind="attrs"
      :data="departmentTree"
      :field-names="DEPT_TREE_FIELD_NAMES"
      :filter-tree-node="filterDeptTreeNode"
      allow-search
      allow-clear
    />
  </a-spin>
</template>

<script setup lang="ts">
/**
 * 部门树选择器：逻辑组件，内部请求 getDeptTree、标准化与搜索过滤。
 * 对外仅 v-model 绑定部门 ID（单选 string / 多选 string[]）；placeholder、multiple 等通过 attrs 透传。
 */
import type { DeptTreeSelectValue } from './types';
import type { DeptItem } from './types';
import { DEPT_TREE_FIELD_NAMES, ensureDeptTreeLoaded, filterDeptTreeNode, getDeptTreeCache } from './index';

defineOptions({ inheritAttrs: false });

// ====== v-model ======

const modelValue = defineModel<DeptTreeSelectValue>();

// ====== 状态 ======

const attrs = useAttrs();
const loading = ref(false);
/** 部门树数据源（组件内部 getDeptTree 加载） */
const departmentTree = ref<DeptItem[]>([]);

// ====== 数据加载 ======

/** 挂载时加载部门树（复用全局缓存） */
onMounted(async () => {
  loading.value = true;
  try {
    await ensureDeptTreeLoaded();
    departmentTree.value = getDeptTreeCache();
  } finally {
    loading.value = false;
  }
});
</script>

<style lang="less" scoped>
.deptTreeSelect__spin {
  display: block;
  width: 100%;
}
</style>
