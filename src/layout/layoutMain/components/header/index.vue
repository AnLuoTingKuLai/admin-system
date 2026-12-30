/**
 * 主布局顶栏：一级菜单改由侧栏展示，顶栏只保留搜索 / 设置 / 用户菜单。
 * 全屏与暗夜模式收纳在设置抽屉中；锁屏收纳在用户下拉中，避免顶栏图标过多。
 */
<template>
  <div class="layout-header">
    <!-- 右侧工具区：搜索、设置、用户 -->
    <div class="layout-header__tools">
      <!-- 全局菜单搜索：图标按钮，也可用 Ctrl+K 快捷键唤起 -->
      <a-tooltip
        content="搜索（Ctrl+K）"
        position="bottom"
      >
        <a-button
          class="tool-btn"
          type="outline"
          shape="circle"
          @click="searchVisible = true"
        >
          <template #icon>
            <icon-search style="margin: 0" />
          </template>
        </a-button>
      </a-tooltip>

      <!-- 主题设置 -->
      <a-tooltip
        content="设置"
        position="bottom"
      >
        <a-button
          class="tool-btn"
          type="outline"
          shape="circle"
          @click="settingVisible = true"
        >
          <template #icon>
            <icon-settings style="margin: 0" />
          </template>
        </a-button>
      </a-tooltip>

      <!-- 用户菜单：锁屏 / 退出 -->
      <a-dropdown trigger="click">
        <div class="user-info">
          <icon-user />
          <span class="user-name">{{ userStore.userName }}</span>
        </div>
        <template #content>
          <!-- 锁定屏幕：原顶栏入口收纳至此 -->
          <a-doption @click="openLockModal">
            <a-space>
              <icon-lock />
              <span>锁定屏幕</span>
            </a-space>
          </a-doption>

          <!-- 退出登录 -->
          <a-doption @click="onLogoutHandle">
            <a-space>
              <icon-export />
              <span>退出登录</span>
            </a-space>
          </a-doption>
        </template>
      </a-dropdown>
    </div>
  </div>

  <!-- 锁屏密码确认弹窗 -->
  <a-modal
    v-if="lockModalVisible"
    v-model:visible="lockModalVisible"
    title="锁定屏幕"
    :width="360"
    ok-text="立即锁定"
    cancel-text="取消"
    unmount-on-close
    @ok="handleConfirmLock"
    @cancel="lockPassword = ''"
  >
    <div style="font-size: 13px; color: var(--color-text-3); margin-bottom: 12px;">
      离开工位时可锁定屏幕以保护数据安全。可设置临时解锁密码，留空则支持一键直接解锁。
    </div>
    <a-input-password
      v-model="lockPassword"
      placeholder="设置临时解锁密码（选填）"
      autocomplete="new-password"
      allow-clear
      @press-enter="handleConfirmLock"
    />
  </a-modal>

  <!-- 主题设置抽屉 -->
  <SettingDrawer v-model:visible="settingVisible" />

  <!-- 全局菜单搜索弹窗 -->
  <HeaderSearch v-model:visible="searchVisible" />
</template>

<script setup lang="ts">
import { IconUser, IconExport, IconSearch, IconSettings, IconLock } from '@arco-design/web-vue/es/icon';
import { useUserStore, useLockStore } from '@/store';
import HeaderSearch from './components/headerSearch/index.vue';
import SettingDrawer from './components/settingDrawer/index.vue';

// ====== 状态 ======

const router = useRouter();
const userStore = useUserStore();
const lockStore = useLockStore();

/** 主题设置抽屉显隐 */
const settingVisible = ref(false);

/** 全局菜单搜索弹窗显隐 */
const searchVisible = ref(false);

/** 锁屏确认弹窗显隐，由用户下拉「锁定屏幕」打开 */
const lockModalVisible = ref(false);

/** 锁屏临时密码，留空则支持一键解锁 */
const lockPassword = ref('');

// ====== 事件处理 ======

/** 打开锁屏弹窗并清空上次输入的临时密码 */
const openLockModal = () => {
  lockPassword.value = '';
  lockModalVisible.value = true;
};

/** 确认锁定：写入锁屏状态后关闭弹窗 */
const handleConfirmLock = () => {
  lockStore.lock(lockPassword.value.trim());
  lockModalVisible.value = false;
  lockPassword.value = '';
};

/** 退出登录并跳转登录页 */
const onLogoutHandle = async () => {
  await userStore.logout();
  router.push({ name: 'login' });
};
</script>

<style scoped lang="less">
@itemGap: 16px;

.layout-header {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  height: 48px;
  background: var(--color-bg-2);
  flex-shrink: 0;

  .layout-header__tools {
    display: flex;
    align-items: center;
    gap: @itemGap;
    flex-shrink: 0;
    padding-right: 16px;
    .user-info {
      display: flex;
      align-items: center;
      gap: 6px;
      cursor: pointer;
      padding: 4px 8px;
      border-radius: 4px;
      color: var(--color-text-2);
      font-size: 14px;

      &:hover {
        background: var(--color-fill-2);
      }

      .user-name {
        max-width: 80px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }

    // 顶栏圆形图标按钮（搜索、设置共用）
    .tool-btn {
      font-size: 14px;

      &.arco-btn-outline {
        border-color: var(--color-border-2);
        color: var(--color-text-2);
      }

      :deep(.arco-btn-icon) {
        margin: 0;
      }
    }
  }
}
</style>
