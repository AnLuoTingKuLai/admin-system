<template>
  <!-- 权限配置树：treeData 外部传入，勾选态由 setCheckedMenuIds / getCheckedMenuIds 控制 -->
  <div
    class="permissionConfigTree"
    :class="{ 'permissionConfigTree-disabled': disabled }"
  >
    <PermissionConfigTreeNode
      v-for="node in innerTree"
      :key="node.id"
      :node="node"
      :depth="0"
      :expanded-ids="expandedIds"
      :disabled="disabled"
      @toggle-expand="onToggleExpand"
      @menu-check="onMenuCheck"
      @op-check="onOpCheck"
    />
  </div>
</template>

<script setup lang="ts">
/**
 * 权限配置树：treeData 外部传入结构；勾选态内部维护，不使用 v-model。
 * 对外 expose setCheckedMenuIds / getCheckedMenuIds。
 */
import type { MenuItem } from './types';
import { CascadeMode } from './types';
import PermissionConfigTreeNode from './PermissionConfigTreeNode.vue';
import {
  applyCheckedMenuIds,
  cloneMenuTree,
  collectExpandableIds,
  collectSubtreeExpandableIds,
  resolveCheckedMenuIds,
  toggleMenuNodeChecked,
  toggleOperationChecked
} from './index';

defineOptions({ inheritAttrs: false });

// ====== Props / Emits ======

/** cascadeMode 使用运行时声明，确保全局注册组件时 kebab-case 传参生效 */
const props = defineProps({
  treeData: {
    type: Array as PropType<MenuItem[]>,
    default: () => []
  },
  defaultExpandAll: {
    type: Boolean,
    default: true
  },
  disabled: {
    type: Boolean,
    default: false
  },
  cascadeMode: {
    type: String as PropType<CascadeMode>,
    default: CascadeMode.bidirectional
  }
});

// ====== 状态 ======

/** 内部菜单树（由 treeData 克隆，承载勾选/半选态） */
const innerTree = ref<MenuItem[]>([]);
/** 非叶子节点展开 id 集合 */
const expandedIds = ref<Set<string>>(new Set());

// ====== 数据同步 ======

/** 按 defaultExpandAll 初始化展开态 */
const syncExpandedIds = () => {
  if (!props.defaultExpandAll) {
    expandedIds.value = new Set();
    return;
  }
  expandedIds.value = new Set(collectExpandableIds(innerTree.value));
};

/** treeData 变更时重建内部树（勾选态由 setCheckedMenuIds 单独写入） */
const syncInnerTree = () => {
  innerTree.value = cloneMenuTree(props.treeData);
  syncExpandedIds();
};

watch(
  () => props.treeData,
  () => {
    syncInnerTree();
  },
  { immediate: true }
);

// ====== 事件处理 ======

/** 切换节点展开：展开仅当前节点；收起时连同子孙分支一并折叠 */
const onToggleExpand = (id: string) => {
  const next = new Set(expandedIds.value);
  if (next.has(id)) {
    collectSubtreeExpandableIds(innerTree.value, id).forEach(subId => next.delete(subId));
  } else {
    next.add(id);
  }
  expandedIds.value = next;
};

/** 菜单节点勾选：根据级联模式决定行为 */
const onMenuCheck = (nodeId: string, checked: boolean) => {
  if (props.disabled) return;
  toggleMenuNodeChecked(innerTree.value, nodeId, checked, props.cascadeMode);
};

/** 按钮权限勾选：根据级联模式决定是否反推父级 */
const onOpCheck = (buttonId: string) => {
  if (props.disabled) return;
  toggleOperationChecked(innerTree.value, buttonId, props.cascadeMode);
};

// ====== 对外方法 ======

/** 按菜单 id 回写勾选态；bidirectional 反算父子态，parentToChild / none 纯赋值 */
const setCheckedMenuIds = (menuIds: string[]) => {
  if (!innerTree.value.length) return;
  applyCheckedMenuIds(innerTree.value, menuIds, props.cascadeMode);
};

/** 获取已勾选菜单 id：bidirectional 返回叶子；parentToChild / none 返回全部已勾选节点 */
const getCheckedMenuIds = (): string[] =>
  resolveCheckedMenuIds(innerTree.value, props.cascadeMode);

defineExpose({ setCheckedMenuIds, getCheckedMenuIds });
</script>

<style lang="less" scoped>
.permissionConfigTree {
  overflow-y: auto;
  flex: 1;
  border: 1px solid var(--color-border);
  border-radius: var(--border-radius-medium);
  padding: 8px 0;
  width: 100%;
  box-sizing: border-box;

  &.permissionConfigTree-disabled {
    max-height: none;
    border: none;
    padding: 4px 0;
    overflow-y: visible;
  }
}
</style>
