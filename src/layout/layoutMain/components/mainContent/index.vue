<template>
  <div class="layout-main-content">
    <router-view v-slot="{ Component, route: currentRoute }">
      <keep-alive
        :include="cachedNames"
        :max="MAX_CACHE_COUNT"
      >
        <component
          :is="Component"
          :key="currentRoute.name"
        />
      </keep-alive>
    </router-view>
  </div>
</template>

<script setup lang="ts">
import { useAppStore, useTabBarStore } from '@/store';

defineOptions({ name: 'MainContent' });

const route = useRoute();
const router = useRouter();
const appStore = useAppStore();
const tabBarStore = useTabBarStore();

// 缓存数量兜底，超出后按最久未使用剔除
const MAX_CACHE_COUNT = 15;

// 正在刷新的路由 name（临时从 include 剔除以销毁缓存）
const refreshingName = ref<string | null>(null);

// 监听 appStore.refreshKey（TabBar 刷新当前标签触发）
watch(
  () => appStore.refreshKey,
  () => {
    if (!route.name) return;
    refreshingName.value = String(route.name);
    nextTick(() => {
      refreshingName.value = null;
    });
  }
);

/**
 * 响应式收集所有标记 meta.keepAlive 的路由 name
 */
const keepAliveRouteNames = computed<Set<string>>(() => {
  return new Set(
    router.getRoutes()
      .filter((record) => Boolean(record.meta?.keepAlive))
      .map((record) => String(record.name))
  );
});

/**
 * keep-alive include 名单：
 * 路由标记 keepAlive ∩ 页签仍存在 ∩ 非当前正在刷新页面
 * Vue 的 include 字符串匹配区分大小写，转成锚定 + 'i' 正则，兼容组件 defineOptions name 与路由 name 大小写差异
 */
const cachedNames = computed<RegExp[]>(() => {
  return tabBarStore.tabBarList
    .map((tab) => String(tab.code))
    .filter((code) => keepAliveRouteNames.value.has(code) && code !== refreshingName.value)
    .map((code) => new RegExp(`^${code}$`, 'i'));
});

// 缓存页的滚动位置记忆（按路由 name），切回缓存页时恢复
const scrollPositions = new Map<string, number>();

const getScrollContainer = () => document.querySelector('.layout-main-content');

watch(
  () => route.name,
  (newName, oldName) => {
    const container = getScrollContainer();
    if (!container) return;
    // 离开缓存页时记录滚动位置（旧页面 DOM 尚未移除，scrollTop 有效）
    if (oldName && keepAliveRouteNames.value.has(String(oldName))) {
      scrollPositions.set(String(oldName), container.scrollTop);
    }
    // 进入缓存页时恢复滚动位置（nextTick 等待缓存 DOM 重新挂载插入后再设置）
    const saved = newName ? scrollPositions.get(String(newName)) : undefined;
    if (saved !== undefined) {
      nextTick(() => {
        getScrollContainer()?.scrollTo({ top: saved });
      });
    }
  }
);

// 关闭页签时同步清理该页面的滚动位置记忆，防止内存泄漏
watch(
  () => tabBarStore.tabBarList,
  (list) => {
    const activeCodes = new Set(list.map((tab) => String(tab.code)));
    for (const key of scrollPositions.keys()) {
      if (!activeCodes.has(key)) {
        scrollPositions.delete(key);
      }
    }
  },
  { deep: true }
);
</script>

<style scoped lang="less">
.layout-main-content {
  flex: 1;
  min-height: 0;
  overflow: auto;
  margin: 0 8px 8px;

  :deep(> *) {
    height: 100%;
  }
}
</style>
