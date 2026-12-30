<template>
  <!-- 菜单面包屑：根据当前路由在菜单树中定位完整层级链路并展示 -->
  <a-breadcrumb class="menuBreadcrumb">
    <a-breadcrumb-item
      v-for="item in breadcrumbItems"
      :key="item.code"
    >{{ item.name }}</a-breadcrumb-item>
  </a-breadcrumb>
</template>

<script setup lang="ts">
import type { AdBreadcrumbItem } from './types';
import type { PermitMenu } from '@/store/modules/app/types';
import { useAppStore } from '@/store';

/** 应用级 store，提供完整菜单树 */
const appStore = useAppStore();

/** 当前路由，路由 name 与菜单 code 一一对应 */
const route = useRoute();

/**
 * 在菜单树中递归查找指定 code 的节点链路（从根到目标节点）
 * @param {PermitMenu[]} tree - 菜单树
 * @param {string} code - 目标菜单编码
 * @returns {PermitMenu[]} 命中的节点链路，未命中时为空数组
 */
function findMenuPath (tree: PermitMenu[], code: string): PermitMenu[] {
  for (const node of tree) {
    // 命中目标节点，链路终止于自身
    if (node.code === code) {
      return [node];
    }
    // 在子树中继续查找，命中则把当前节点接到链路头部
    const childPath = findMenuPath(node.children || [], code);
    if (childPath.length > 0) {
      return [node, ...childPath];
    }
  }
  return [];
}

/** 面包屑数据：优先取菜单树链路，菜单未命中时回退到路由匹配链路 */
const breadcrumbItems = computed<AdBreadcrumbItem[]>(() => {
  // 当前路由 name 即菜单 code
  const code = String(route.name || '');
  // 在菜单树中查找完整层级链路
  const menuPath = findMenuPath(appStore.permitMenuList, code);
  if (menuPath.length > 0) {
    return menuPath.map((n) => ({ code: n.code, name: n.name }));
  }
  // 页面不在菜单中（如详情页）时，按路由匹配链路的 meta.title 兜底展示
  return route.matched
    .filter((m) => Boolean(m.meta?.title))
    .map((m) => ({ code: String(m.name), name: String(m.meta.title) }));
});
</script>

<style lang="less" scoped>
.menuBreadcrumb {
  // 面包屑作为标题辅助信息，整体缩小一号并使用次要文字色
  :deep(.arco-breadcrumb-item) {
    font-size: 13px;
    color: var(--color-text-3);
  }
}
</style>
