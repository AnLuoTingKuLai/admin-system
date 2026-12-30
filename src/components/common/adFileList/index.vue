<template>
  <!--
    通用链接文件展示组件：纯图片走图片墙（无元信息，点击放大），含非图片时统一走文件列表行（图片显示缩略图）。
    预览（新标签页，仅浏览器可预览类型）与下载内置；`showPreview=false` 时不展示预览、点击直接下载。删除按钮仅上传模式（mode="upload"）显示；actions 插槽可扩展更多操作按钮。
  -->
  <div class="adFileList">
    <template v-if="props.list.length">
      <!-- 纯图片场景：图片墙（无元信息，点击放大） -->
      <a-image-preview-group
        v-if="isPureImageList"
        infinite
      >
        <div class="adFileList__imgWall">
          <div
            v-for="item in props.list"
            :key="item.id"
            class="adFileList__imgItem"
            :class="{
              'adFileList__imgItem-error': item.status === 'error',
              'adFileList__imgItem-disabled': item.status === 'uploading' || item.status === 'error'
            }"
            :style="imgItemStyle"
          >
            <a-image
              :src="item.url"
              :alt="item.fileName"
              width="100%"
              height="100%"
              fit="contain"
              :preview="props.showPreview && (item.status ?? 'done') === 'done'"
            />
            <div
              v-if="item.status === 'uploading'"
              class="adFileList__imgProgress"
            >
              <a-progress
                :percent="(item.progress ?? 0) / 100"
                size="mini"
                :show-text="false"
              />
            </div>
            <!-- 操作按钮：hover 显示半透明黑纱 + 居中图标（预览 display/upload 均有，删除仅上传模式） -->
            <div
              v-if="item.status !== 'uploading'"
              class="adFileList__imgActions"
            >
              <a-link
                v-if="(item.status ?? 'done') === 'done' && props.showPreview"
                class="adFileList__imgActionBtn"
                @click.stop="onPreviewImage($event, item)"
              >
                <icon-eye />
              </a-link>
              <a-link
                v-else-if="(item.status ?? 'done') === 'done'"
                class="adFileList__imgActionBtn"
                @click.stop="onDownload(item)"
              >
                <icon-download />
              </a-link>
              <a-link
                v-if="props.mode === 'upload'"
                class="adFileList__imgActionBtn"
                @click.stop="onRemove(item)"
              >
                <icon-delete />
              </a-link>
            </div>
          </div>
        </div>
      </a-image-preview-group>

      <!-- 含非图片场景：统一文件列表行（图片以缩略图替代类型图标位置） -->
      <div
        v-else
        class="adFileList__fileList"
      >
        <div
          v-for="(item, index) in props.list"
          :key="item.id"
          class="adFileList__fileRow"
          :class="{ 'adFileList__fileRow-error': item.status === 'error' }"
        >
          <img
            v-if="isImageFile(item)"
            class="adFileList__thumb"
            :src="item.url"
            :alt="item.fileName"
          >
          <span
            v-else
            class="adFileList__fileIcon"
            :style="{ backgroundColor: getFileTypeIcon(item).color }"
          >{{ getFileTypeIcon(item).label }}</span>
          <div class="adFileList__fileInfo">
            <div
              class="adFileList__fileName"
              :title="item.fileName"
            >
              {{ item.fileName }}
            </div>
            <div
              v-if="metaText(item)"
              class="adFileList__meta"
            >
              {{ metaText(item) }}
            </div>
          </div>
          <div class="adFileList__actions">
            <a-progress
              v-if="item.status === 'uploading'"
              :percent="(item.progress ?? 0) / 100"
              size="small"
              class="adFileList__rowProgress"
            />
            <template v-else>
              <template v-if="props.showActions && item.url">
                <a-link
                  v-if="props.showPreview && isPreviewableFile(item)"
                  @click="onPreview(item)"
                >预览</a-link>
                <a-link @click="onDownload(item)">下载</a-link>
              </template>
              <a-link
                v-if="props.mode === 'upload'"
                status="danger"
                @click="onRemove(item)"
              >删除</a-link>
              <!-- actions 插槽：index 为列表下标，定位请优先用 item.id -->
              <slot
                name="actions"
                :item="item"
                :index="index"
              />
            </template>
          </div>
        </div>
      </div>
    </template>
    <slot
      v-else
      name="empty"
    >
      <a-empty description="暂无文件" />
    </slot>
  </div>
</template>

<script setup lang="ts">
/**
 * AdFileList 通用链接文件展示组件。
 * 展示已上传的链接文件（图片/文档/PDF 等）：图片墙支持放大预览（a-image-preview-group），
 * 文件行展示桌面风格类型图标、文件名与元信息（上传人 · 上传时间 · 上传渠道）。
 * 内置预览/下载；`showPreview=false` 时不展示预览入口，统一走下载。
 * 删除按钮仅上传模式（mode="upload"，由 AdUpload useFileList 使用）显示，展示模式无删除入口；
 * 更多扩展操作通过 actions 作用域插槽注入。
 */
import type { AdFileItem, AdFileListEmits } from './types';
import { downloadFile } from '@/utils/download';
import { formatSize } from '../adUpload/utils';
import { getFileTypeIcon, isImageFile, isPreviewableFile } from './utils';

/** AdFileList Props */
interface AdFileListProps {
  /** 文件数组 */
  list?: AdFileItem[];
  /** 图片墙缩略图宽度(px)，object-fit: contain 完整显示 */
  imageSize?: number;
  /** 图片墙缩略图高度(px)，缺省与 imageSize 相同（正方形） */
  imageHeight?: number;
  /** 是否显示元信息行（纯图片场景自动忽略） */
  showMeta?: boolean;
  /** 是否显示默认操作按钮（预览/下载） */
  showActions?: boolean;
  /** 是否显示预览；关闭后只保留下载，不打开站内/新标签预览 */
  showPreview?: boolean;
  /** 展示模式：display 纯展示（无删除按钮）；upload 上传模式（内置删除按钮），由 AdUpload useFileList 传入 */
  mode?: 'display' | 'upload';
  /** type 编码 → 显示文案映射 */
  typeMap?: Record<string, string>;
}

const props = withDefaults(defineProps<AdFileListProps>(), {
  list: () => [],
  imageSize: 100,
  imageHeight: undefined,
  showMeta: true,
  showActions: true,
  showPreview: true,
  mode: 'display',
  typeMap: () => ({})
});

const emit = defineEmits<AdFileListEmits>();

/** 是否纯图片列表：是则走图片墙，否则统一走文件列表行（图片显示缩略图） */
const isPureImageList = computed(() => props.list.every(isImageFile));

const imgItemStyle = computed(() => ({
  width: `${props.imageSize}px`,
  height: `${props.imageHeight ?? props.imageSize}px`
}));

/** 渠道映射：当前没有内置字段常量，仅使用 props.typeMap */
const mergedTypeMap = computed(() => ({ ...props.typeMap }));

/** 元信息文案：文件大小 · 上传人 · 上传时间 · 渠道（各段存在才渲染） */
const metaText = (item: AdFileItem): string => {
  if (!props.showMeta) {
    return '';
  }
  // 默认渠道不提供额外业务信息，隐藏该段及其分隔符
  const channelText = item.type && item.type !== 'default'
    ? (mergedTypeMap.value[item.type] ?? item.type)
    : '';
  return [
    item.fileSize ? formatSize(item.fileSize) : '',
    item.uploaderName,
    item.uploadTime,
    channelText
  ].filter(Boolean).join(' · ');
};

/** 预览：新标签页打开签名 URL（PDF/图片/txt 浏览器原生渲染，doc/xls 自动触发下载） */
const onPreview = (item: AdFileItem) => {
  window.open(item.url, '_blank');
  emit('preview', item);
};

/** 下载：复用 downloadFile */
const onDownload = (item: AdFileItem) => {
  downloadFile(item.url, item.fileName);
  emit('download', item);
};

/** 图片墙预览：触发同项内 a-image 的点击，复用 a-image-preview-group 放大预览 */
const onPreviewImage = (event: MouseEvent, item: AdFileItem) => {
  const img = (event.currentTarget as HTMLElement).closest('.adFileList__imgItem')?.querySelector('img');
  img?.click();
  emit('preview', item);
};

/** 删除：仅抛出事件，列表数据由消费方移除 */
const onRemove = (item: AdFileItem) => {
  emit('remove', item);
};
</script>

<style lang="less" scoped>
.adFileList {
  width: 100%;

  &__imgWall {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  &__imgItem {
    position: relative;
    border: 1px solid var(--color-border-2);
    border-radius: 4px;
    overflow: hidden;
    // contain 完整显示图片，留白区域垫一层底色
    background-color: var(--color-fill-2);
  }

  &__imgItem-error {
    border-color: rgb(var(--red-6));
  }

  &__imgItem-disabled {
    cursor: default;
  }

  &__imgProgress {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    padding: 4px 8px;
    background: rgba(0, 0, 0, 0.4);
  }

  // 图片墙操作：hover 显示整图半透明黑纱 + 居中纯白图标（预览 + 删除），无按钮色块、无 hover 变色
  &__imgActions {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    background: rgba(0, 0, 0, 0.4);
    opacity: 0;
    transition: opacity 0.2s;
    // 非按钮区域点击穿透，仍可触发图片放大预览
    pointer-events: none;
  }

  &__imgItem:hover &__imgActions {
    opacity: 1;
  }

  &__imgActionBtn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--color-white);
    font-size: 16px;
    line-height: 1;
    pointer-events: auto;

    // 覆盖 a-link 默认 hover 泛白背景，保持图标可辨识
    &:hover {
      background: transparent;
      color: var(--color-white);
    }
  }

  &__fileList {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  &__fileRow {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 12px;
    border: 1px solid var(--color-border-2);
    border-radius: 4px;
  }

  &__fileRow-error {
    border-color: rgb(var(--red-6));
  }

  // 文件行内图片缩略图：替代类型图标位置，contain 完整显示
  &__thumb {
    flex: none;
    width: 30px;
    height: 36px;
    border-radius: 4px;
    object-fit: contain;
    background-color: var(--color-fill-2);
  }

  // 桌面文件风格图标：彩色底 + 右上折角 + 扩展名文字
  &__fileIcon {
    position: relative;
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 30px;
    height: 36px;
    border-radius: 4px;
    color: var(--color-white);
    font-size: 9px;
    font-weight: 600;
    line-height: 1;

    &::after {
      content: '';
      position: absolute;
      top: 0;
      right: 0;
      border-style: solid;
      border-width: 0 9px 9px 0;
      border-color: transparent rgba(255, 255, 255, 0.75) transparent transparent;
      border-radius: 0 4px 0 0;
    }
  }

  &__fileInfo {
    flex: 1;
    min-width: 0;
  }

  &__fileName {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 13px;
    color: var(--color-text-1);
  }

  &__meta {
    margin-top: 2px;
    font-size: 12px;
    color: var(--color-text-3);
  }

  &__actions {
    flex: none;
    display: flex;
    align-items: center;
    gap: 12px;
  }

  &__rowProgress {
    width: 120px;
  }
}
</style>
