<template>
  <a-config-provider global>
    <template #empty>
      <div class="globalEmpty">
        <img
          class="globalEmpty__image"
          :src="noSearchResultIcon"
          alt=""
        >
        <div class="globalEmpty__text">暂无数据</div>
      </div>
    </template>
    <router-view />
  </a-config-provider>
</template>

<script lang="ts" setup>
import noSearchResultIcon from '@/assets/images/icon/noSearchResult.svg';
</script>
<style lang="less">
/*每个页面公共css */
@import "@/assets/iconfont/iconfont.css";
@import '@/assets/style/global.less';

.globalEmpty {
  padding: 16px 0;
  text-align: center;
}

.globalEmpty__image {
  width: 80px;
  height: 80px;
}

.globalEmpty__text {
  margin-top: 4px;
  color: var(--color-text-3);
  font-size: 14px;
}
</style>
