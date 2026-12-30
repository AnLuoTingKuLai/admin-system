<template>
  <!-- 全局菜单搜索弹窗 -->
  <a-modal
    v-model:visible="visible"
    class="headerSearchModal"
    :footer="false"
    :closable="false"
    mask-closable
    unmount-on-close
    width="520px"
    @open="onOpen"
  >
    <!-- 搜索输入框：占据弹窗标题栏，打开即聚焦 -->
    <template #title>
      <a-input
        ref="inputRef"
        v-model="keyword"
        placeholder="请输入菜单名称关键词"
        allow-clear
      >
        <template #prefix>
          <icon-search :size="18" />
        </template>
      </a-input>
    </template>

    <!-- 内容区固定高度，空态与列表撑满同一高度，弹窗不随结果多少跳动 -->
    <a-scrollbar style="height: 400px; overflow: auto">
      <!-- 未输入关键词：引导提示 -->
      <div
        v-if="!keyword"
        class="headerSearchModal__empty"
      >
        <icon-search
          :size="48"
          :stroke-width="2"
        />
        <p>输入关键词以搜索菜单</p>
      </div>

      <!-- 有输入但无匹配结果 -->
      <a-empty
        v-else-if="!searchResults.length"
        class="headerSearchModal__emptyResult"
        description="暂无匹配菜单"
      />

      <!-- 结果列表：仅包含有权限的叶子菜单，支持 ↑/↓ 选中、Enter 跳转 -->
      <div
        v-else
        class="headerSearchModal__list"
      >
        <div
          v-for="(item, index) in searchResults"
          :key="item.code"
          class="headerSearchModal__item"
          :class="{ 'headerSearchModal__item-active': index === activeIndex }"
          @click="onJump(item)"
          @mouseenter="activeIndex = index"
        >
          <!-- 菜单图标：iconfont 类名，与侧栏菜单同一来源 -->
          <i
            v-if="item.icon"
            class="iconfont headerSearchModal__itemIcon"
            :class="item.icon"
          />

          <div class="headerSearchModal__itemMain">
            <span>{{ item.title }}</span>
            <!-- 归属路径：祖先菜单标题链，用于区分不同分组下的同名菜单 -->
            <span
              v-if="item.parentTitles.length"
              class="headerSearchModal__itemPath"
            >
              {{ item.parentTitles.join(' / ') }}
            </span>
          </div>

          <icon-right />
        </div>
      </div>
    </a-scrollbar>

    <!-- 底部快捷键说明 -->
    <div class="headerSearchModal__footer">
      <span class="headerSearchModal__hint">
        <kbd>↑</kbd><kbd>↓</kbd> 选择
      </span>
      <span class="headerSearchModal__hint">
        <kbd>Enter</kbd> 打开
      </span>
      <span class="headerSearchModal__hint">
        <kbd>Esc</kbd> 关闭
      </span>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
/**
 * 全局菜单搜索弹窗：关键词模糊匹配有权限的叶子菜单，点击或回车跳转到对应路由。
 * 对外接口：v-model:visible 控制弹窗显隐；入口为顶栏搜索按钮 + Ctrl+K 快捷键。
 * 关键约束：数据源 serverMenuList 已是权限过滤后的菜单树，无权限菜单不会出现在结果中；
 * 跳转前再用 router.hasRoute 兜底，防止 pinia 持久化的旧菜单数据跳到未注册路由。
 */
import type { PermitMenu } from '@/store/modules/app/types';
import { IconRight, IconSearch } from '@arco-design/web-vue/es/icon';
import { useAppStore } from '@/store';

defineOptions({ name: 'HeaderSearch' });

// ====== 类型定义 ======

/** 搜索结果项：可跳转的叶子菜单 + 祖先标题链（展示归属路径） */
interface SearchResultItem {
  code: string;
  title: string;
  icon?: string;
  parentTitles: string[];
}

// ====== Props / Emits ======

// 弹窗显隐，由父组件顶栏搜索按钮或 Ctrl+K 快捷键驱动
const visible = defineModel<boolean>('visible', { default: false });

// ====== 状态 ======

const router = useRouter();
const appStore = useAppStore();

// 搜索输入框引用，弹窗打开时自动聚焦
const inputRef = ref<{ focus:() => void }>();

// 搜索关键词，驱动 searchResults 实时过滤
const keyword = ref('');

// 键盘 ↑/↓ 当前选中的结果下标，Enter 跳转该项
const activeIndex = ref(0);

// ====== 搜索结果 ======

/** 递归收集菜单树中可跳转的叶子菜单（type 为 menu 且无子节点），parentTitles 为祖先标题链 */
const collectLeafMenus = (list: PermitMenu[], parentTitles: string[]): SearchResultItem[] => {
  const result: SearchResultItem[] = [];
  list.forEach((item) => {
    // 有子节点的菜单在侧栏中是分组入口，本身不可跳转，继续向下收集
    if (item.children?.length) {
      result.push(...collectLeafMenus(item.children, [...parentTitles, item.title || item.name]));
      return;
    }
    if (item.type === 'menu') {
      result.push({
        code: item.code,
        title: item.title || item.name,
        icon: item.icon,
        parentTitles
      });
    }
  });
  return result;
};

// 按关键词模糊匹配菜单标题；serverMenuList 本身已是权限过滤后的数据，结果天然不含无权限菜单
// 同时匹配祖先标题链：搜父级分组名时，展示该分组下的所有叶子菜单
const searchResults = computed<SearchResultItem[]>(() => {
  const kw = keyword.value.trim().toLowerCase();
  if (!kw) return [];
  return collectLeafMenus(appStore.serverMenuList, [])
    .filter(item =>
      item.title.toLowerCase().includes(kw) ||
      item.parentTitles.some(title => title.toLowerCase().includes(kw))
    );
});

// 关键词变化会重建结果列表，重置键盘选中下标，防止 Enter 越界取到 undefined
watch(keyword, () => {
  activeIndex.value = 0;
});

// ====== 事件处理 ======

/** 弹窗打开时清空上次搜索并聚焦输入框 */
const onOpen = () => {
  keyword.value = '';
  activeIndex.value = 0;
  nextTick(() => inputRef.value?.focus());
};

/** 关闭弹窗并复位搜索状态，避免下次打开残留旧关键词 */
const closeModal = () => {
  visible.value = false;
  keyword.value = '';
};

/** 跳转菜单对应路由；hasRoute 兜底拦截持久化残留的无权限菜单 */
const onJump = (item: SearchResultItem) => {
  if (!router.hasRoute(item.code)) {
    Message.warning('暂无该页面的访问权限');
    return;
  }
  router.push({ name: item.code });
  closeModal();
};

/** 键盘移动选中项后，保证选中项在滚动可视区内 */
const scrollActiveIntoView = () => {
  nextTick(() => {
    document.querySelector('.headerSearchModal__item-active')?.scrollIntoView({ block: 'nearest' });
  });
};

/**
 * 全局快捷键：Ctrl+K 唤起搜索；
 * 弹窗打开时 ↑/↓ 循环移动选中项、Enter 跳转当前选中项（Esc 由 a-modal 默认处理关闭）
 */
const onKeydown = (e: KeyboardEvent) => {
  if (e.ctrlKey && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    visible.value = true;
    return;
  }
  if (!visible.value) return;
  const total = searchResults.value.length;
  if (!total) return;
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    activeIndex.value = (activeIndex.value + 1) % total;
    scrollActiveIntoView();
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    activeIndex.value = (activeIndex.value - 1 + total) % total;
    scrollActiveIntoView();
  } else if (e.key === 'Enter') {
    e.preventDefault();
    const target = searchResults.value[activeIndex.value];
    if (target) onJump(target);
  }
};

// ====== 生命周期 / 监听 ======

onMounted(() => window.addEventListener('keydown', onKeydown));
onUnmounted(() => window.removeEventListener('keydown', onKeydown));
</script>

<style lang="less">
// a-modal 渲染在 body 下，scoped 无法命中，故用唯一的 Block 类名限定作用范围
.headerSearchModal {
  .arco-modal-header {
    padding: 8px 12px;
  }

  // 空态撑满固定高度内容区并居中
  &__empty,
  &__emptyResult {
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    color: var(--color-text-3);
  }

  &__list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  &__item {
    display: flex;
    align-items: center;
    gap: 12px;
    height: 56px;
    padding: 0 12px;
    border: 1px solid var(--color-neutral-3);
    border-radius: var(--border-radius-medium);
    cursor: pointer;

    // 鼠标悬停与键盘选中共用同一高亮
    &:hover,
    &.headerSearchModal__item-active {
      border-color: rgb(var(--primary-6));
      background: var(--color-fill-1);
    }
  }

  &__itemIcon {
    font-size: 16px;
    line-height: 1;
  }

  &__itemMain {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }

  &__itemPath {
    font-size: 12px;
    color: var(--color-text-3);
  }

  &__footer {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px solid var(--color-neutral-3);
  }

  &__hint {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    color: var(--color-text-3);

    kbd {
      padding: 2px 6px;
      border: 1px solid var(--color-neutral-3);
      border-radius: var(--border-radius-small);
      background: var(--color-fill-1);
      font-size: 12px;
      line-height: 1;
    }
  }
}
</style>
