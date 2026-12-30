<template>
  <!-- 单节点：非 button 分支可展开；menuType 为 button 的子节点横向展示 -->
  <div
    class="permissionConfigTreeNode"
    :class="{ 'permissionConfigTreeNode-disabled': disabled }"
  >
    <div
      class="permissionConfigTreeNode__row"
      :style="{ paddingLeft: `${rowIndent}px` }"
    >
      <icon-right
        v-if="showBranchSwitcher"
        class="permissionConfigTreeNode__switcher"
        :class="{ 'permissionConfigTreeNode__switcher-expanded': isExpanded }"
        @click.stop="emit('toggle-expand', node.id)"
      />
      <span
        v-else
        class="permissionConfigTreeNode__switcher permissionConfigTreeNode__switcher-placeholder"
      />

      <!-- 全局 disabled：只读展示，无 checkbox，仅图标 + 名称 -->
      <span
        v-if="disabled"
        class="permissionConfigTreeNode__name"
      >
        <i
          v-if="displayIcon"
          class="iconfont permissionConfigTreeNode__menuIcon"
          :class="[
            displayIcon,
            isBranchMenuIcon ? 'permissionConfigTreeNode__menuIcon-primary' : 'permissionConfigTreeNode__menuIcon-secondary'
          ]"
        />
        {{ node.name }}
      </span>

      <a-checkbox
        v-else
        class="permissionConfigTreeNode__checkbox"
        :model-value="node.checked"
        :indeterminate="node.indeterminate"
        :disabled="node.disabled"
        @change="onMenuCheckChange"
      >
        <span class="permissionConfigTreeNode__name">
          <i
            v-if="displayIcon"
            class="iconfont permissionConfigTreeNode__menuIcon"
            :class="displayIcon"
          />
          {{ node.name }}
        </span>
      </a-checkbox>
    </div>

    <!-- 按钮权限：menuType 为 button 的子节点横向展示；disabled 时仅展示已勾选标签 -->
    <div
      v-if="showButtons"
      class="permissionConfigTreeNode__ops"
      :class="{ 'permissionConfigTreeNode__ops-readonly': disabled }"
      :style="{ paddingLeft: `${opsIndent}px` }"
      @click.stop
    >
      <template v-if="disabled">
        <span
          v-for="btn in checkedButtons"
          :key="btn.id"
          class="permissionConfigTreeNode__opTag"
        >{{ btn.name }}</span>
      </template>
      <template v-else>
        <a-checkbox
          v-for="btn in buttonChildren"
          :key="btn.id"
          class="permissionConfigTreeNode__opItem"
          :model-value="btn.checked"
          :disabled="btn.disabled"
          @change="onButtonCheckChange(btn.id)"
        >{{ btn.name }}</a-checkbox>
      </template>
    </div>

    <template v-if="showChildren">
      <PermissionConfigTreeNode
        v-for="child in branchChildren"
        :key="child.id"
        :node="child"
        :depth="depth + 1"
        :expanded-ids="expandedIds"
        :disabled="disabled"
        @toggle-expand="emit('toggle-expand', $event)"
        @menu-check="(nodeId, checked) => emit('menu-check', nodeId, checked)"
        @op-check="(buttonId) => emit('op-check', buttonId)"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
/**
 * 权限配置树递归节点：非 button 分支展示展开箭头与级联勾选；button 子节点横向展示。
 */
import type { PermissionConfigTreeNodeEmits, PermissionConfigTreeNodeProps } from './types';
import { buildRouterIconMap } from '@/router/utils/routeIconMap';
import PermissionConfigTreeNode from './PermissionConfigTreeNode.vue';
import { getBranchChildren, getButtonChildren, hasBranchChildren, hasExpandableContent } from './index';

defineOptions({ inheritAttrs: false });

// ====== Props / Emits ======

const props = withDefaults(defineProps<PermissionConfigTreeNodeProps>(), {
  disabled: false
});

const emit = defineEmits<PermissionConfigTreeNodeEmits>();

// ====== 常量 / 配置 ======

/** 每级缩进像素，与原型树层级视觉对齐 */
const INDENT_STEP = 22;
/** 展开箭头占位宽 */
const SWITCHER_WIDTH = 18;
/** 菜单 checkbox 与操作区之间的偏移 */
const CHECKBOX_OFFSET = 26;

/** 路由 code -> meta.icon，菜单缺 icon 时按 code 同名匹配 */
const routerIconMap = buildRouterIconMap();

// ====== 计算属性 ======

/** 展示用 icon：优先节点自身，缺省时按 code 匹配静态路由 meta.icon */
const displayIcon = computed(() => {
  if (props.node.icon) return props.node.icon;
  if (props.node.code) return routerIconMap[props.node.code] || '';
  return '';
});

/** 分支子节点：排除 menuType 为 button 的按钮权限 */
const branchChildren = computed(() => getBranchChildren(props.node));

/** 按钮权限子节点：横向展示 */
const buttonChildren = computed(() => getButtonChildren(props.node));

const showBranchSwitcher = computed(() => hasExpandableContent(props.node));

const isExpanded = computed(() => props.expandedIds.has(props.node.id));

const showChildren = computed(() => hasBranchChildren(props.node) && isExpanded.value);

/** 非叶子节点使用主题色图标，叶子使用次要色（disabled 只读态） */
const isBranchMenuIcon = computed(() => showBranchSwitcher.value);

/** disabled 只读：仅展示已勾选的按钮权限 */
const checkedButtons = computed(
  () => buttonChildren.value.filter(btn => btn.checked)
);

/** 是否展示按钮区：编辑态需展开后展示；只读态仅有已勾选按钮时展示 */
const showButtons = computed(() => {
  if (!buttonChildren.value.length) return false;
  if (props.disabled) return checkedButtons.value.length > 0;
  return isExpanded.value;
});

/** 行左侧缩进：根节点保留内边距，子级按 depth 递增 */
const rowIndent = computed(() => 12 + props.depth * INDENT_STEP);

/** 按钮权限行缩进：只读态无 checkbox，与菜单名称左对齐 */
const opsIndent = computed(() => {
  const base = rowIndent.value + SWITCHER_WIDTH;
  if (props.disabled) return base + 4;
  return base + CHECKBOX_OFFSET;
});

// ====== 事件处理 ======

/** 菜单 checkbox 变更：全局只读或节点 disabled 时不向上冒泡 */
const onMenuCheckChange = (
  value: boolean | (string | number | boolean)[]
) => {
  if (props.disabled) return;
  if (props.node.disabled) return;
  const checked = typeof value === 'boolean' ? value : Boolean(value[0]);
  emit('menu-check', props.node.id, checked);
};

/** 按钮权限 checkbox 变更：全局只读或按钮 disabled 时不向上冒泡 */
const onButtonCheckChange = (buttonId: string) => {
  if (props.disabled) return;
  emit('op-check', buttonId);
};
</script>

<style lang="less" scoped>
.permissionConfigTreeNode {
  width: 100%;
  flex: 1;
  &.permissionConfigTreeNode-disabled {
    .permissionConfigTreeNode__row {
      height: 36px;

      &:hover {
        background: transparent;
      }
    }

    .permissionConfigTreeNode__name {
      font-weight: 500;
      color: var(--color-text-1);
    }

    .permissionConfigTreeNode__menuIcon-primary {
      color: rgb(var(--primary-6));
    }

    .permissionConfigTreeNode__menuIcon-secondary {
      color: var(--color-text-3);
    }
  }
}

.permissionConfigTreeNode__row {
  display: flex;
  align-items: center;
  gap: 4px;
  height: 32px;
  width: 100%;
  box-sizing: border-box;
  padding-right: 12px;
  border-radius: 4px;
  transition: background 0.12s;

  &:hover {
    background: var(--color-fill-1);
  }
}

.permissionConfigTreeNode__switcher {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 22px;
  flex-shrink: 0;
  margin-top: 0;
  color: var(--color-text-3);
  cursor: pointer;
  transition: transform 0.15s;
}

.permissionConfigTreeNode__switcher-expanded {
  transform: rotate(90deg);
}

.permissionConfigTreeNode__switcher-placeholder {
  visibility: hidden;
  pointer-events: none;
}

.permissionConfigTreeNode__checkbox {
  flex: 1;
  min-width: 0;
  margin: 0;
  align-items: center;

  :deep(.arco-checkbox-label) {
    flex: 1;
    min-width: 0;
  }
}

.permissionConfigTreeNode__name {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  line-height: 22px;
  font-weight: 500;
  color: var(--color-text-1);
}

.permissionConfigTreeNode__menuIcon {
  flex-shrink: 0;
  font-size: 14px;
  color: var(--color-text-3);
}

.permissionConfigTreeNode__ops {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  width: 100%;
  box-sizing: border-box;
  min-height: 32px;
  margin: 0;
  padding: 4px 12px 4px 0;

  &.permissionConfigTreeNode__ops-readonly {
    min-height: 28px;
    padding: 0 12px 8px 0;
    gap: 8px;
  }
}

/** disabled 只读：已配置按钮权限标签（浅蓝底 + 主题色描边与文字） */
.permissionConfigTreeNode__opTag {
  display: inline-flex;
  align-items: center;
  height: 26px;
  padding: 0 10px;
  font-size: 13px;
  line-height: 1;
  white-space: nowrap;
  color: rgb(var(--primary-6));
  background: rgb(var(--primary-1));
  border: 1px solid rgb(var(--primary-3));
  border-radius: 999px;
}

.permissionConfigTreeNode__opItem {
  display: inline-flex;
  align-items: center;
  height: 26px;
  margin: 4px;
  padding: 0 8px;
  line-height: 1;
  white-space: nowrap;
  background: var(--color-fill-2);
  border: 1px solid transparent;
  border-radius: 999px;
  cursor: pointer;
  transition: background 0.12s, border-color 0.12s, color 0.12s;

  :deep(.arco-checkbox) {
    margin: 0;
    padding: 0;
    align-items: center;
  }

  :deep(.arco-checkbox-label) {
    margin-left: 4px;
    font-size: 13px;
    color: var(--color-text-1);
  }

  &:hover {
    background: rgb(var(--primary-1));
    border-color: rgb(var(--primary-6));

    :deep(.arco-checkbox-label) {
      color: rgb(var(--primary-6));
    }
  }
}
</style>
