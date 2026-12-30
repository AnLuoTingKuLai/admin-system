import type { TabBarState, tabItme } from './types';
import { useAppStore } from '@/store';

// pinia对象
const useTabBarStore = defineStore('pinia-tabBar', {
  persist: true,
  state: (): TabBarState => ({
    tabBarList: []
  }),

  getters: {
  },

  actions: {
    setInfo (partial: Partial<TabBarState>) {
      this.$patch(partial);
    },
    resetInfo () {
      this.$reset();
    },
    addTag (item:tabItme) {
      // 已在列表中则忽略
      if (this.tabBarList.some(tabItem => tabItem.code === item.code)) {
        return;
      }
      this.tabBarList.push(item);
    },
    deleteTag (item:tabItme) {
      // 固定标签不允许关闭
      if (item.pinned) return;

      const index = this.tabBarList.findIndex(tab => tab.code === item.code);
      if (index === -1) return;

      const appStore = useAppStore();
      const isCurrent = appStore.currentMenuKey === item.code;

      // 删除对应元素
      this.tabBarList.splice(index, 1);

      // 仅当关闭的是当前激活 Tab 时才切换选中项，保持非当前 Tab 关闭时页面不变
      if (isCurrent && this.tabBarList.length) {
        let newIndex = index - 1;
        if (newIndex < 0) newIndex = 0;
        const _currentMenuKey = this.tabBarList[newIndex]?.code;
        appStore.currentMenuKeyChange(_currentMenuKey);
      }
    },
    togglePin (item: tabItme) {
      const target = this.tabBarList.find(tab => tab.code === item.code);
      if (target) {
        target.pinned = !target.pinned;
      }
    }
  }
});

export default useTabBarStore;
