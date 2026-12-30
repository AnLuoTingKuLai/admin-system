<template>
  <!--
    通用文件上传组件：基于 Arco Upload 二次封装，默认对接基础文件服务。
    继承 Arco Upload 所有 Props / 事件 / 插槽；未覆盖的属性通过 $attrs 透传。
  -->
  <div
    class="file-upload-wrapper"
    :class="{
      'file-upload-wrapper--picture': isPictureCard,
      'file-upload-wrapper--top': props.triggerPosition === 'top'
    }"
    :style="uploadStyle"
  >
    <a-upload
      v-if="!isReadonly"
      v-model:file-list="innerFileList"
      :accept="acceptValue"
      :custom-request="realCustomRequest"
      :image-preview="props.showPreview"
      :on-before-upload="onBeforeUpload"
      v-bind="restAttrs"
      :show-file-list="showFileListValue"
      @change="onChange"
    >
      <slot>
        <a-button type="outline">点击上传</a-button>
      </slot>
    </a-upload>
    <AdFileList
      v-if="props.useFileList && adFileItems.length"
      class="file-upload-list"
      :list="adFileItems"
      :mode="isReadonly ? 'display' : 'upload'"
      :show-preview="props.showPreview"
      :image-size="imgWallSize.width"
      :image-height="imgWallSize.height"
      @remove="onRemoveFile"
    />
    <div
      v-if="props.tip"
      class="file-upload-tip"
    >
      {{ props.tip }}
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * FileUpload 通用文件上传组件。
 * 基于 Arco Upload 二次封装，默认上传到 /v1/basic/file/upload（基础文件服务）。
 * 保留 Arco Upload 的全部能力：所有未显式声明的 Props、事件、插槽均通过 $attrs 透传。
 *
 * 数据约定：v-model 统一绑定文件 ID 数组（单文件为长度 1 的数组），
 * 组件内置 useFileDetail 自动调 listByIds 解析文件详情用于展示，业务方无需自行组装文件数据。
 */
import type { AdFileItem } from '../adFileList/types';
import type { FileUploadEmits, FileUploadProps } from './types';
import type { FileItem, RequestOption, UploadRequest } from '@arco-design/web-vue';
import { useFileDetail } from '@/hooks/useFileDetail';
import AdFileList from '../adFileList/index.vue';
import { formatSize, generateUid, isAcceptedFileType } from './utils';

/** 默认上传接口地址（当前无接口，仅作为组件默认 action 占位） */
const DEFAULT_UPLOAD_URL = '/v1/basic/file/upload';

const attrs = useAttrs();

const props = withDefaults(defineProps<FileUploadProps>(), {
  action: DEFAULT_UPLOAD_URL,
  useFileList: true,
  readonly: false,
  showPreview: true,
  triggerPosition: 'bottom',
  imageStyle: () => ({ })
});

const emit = defineEmits<FileUploadEmits>();

const acceptValue = computed(() => {
  if (typeof props.accept === 'string' && props.accept.trim()) {
    return props.accept;
  }
  return typeof attrs.accept === 'string' ? attrs.accept : '';
});

const isSingle = computed(() => Number(attrs.limit ?? 0) === 1);

/** 是否图片墙模式（list-type="picture-card"）：图片项与 + 触发器同行展示 */
const isPictureCard = computed(() => (attrs.listType ?? attrs['list-type']) === 'picture-card');

/** 只读态（readonly 或 disabled）：隐藏上传入口，AdFileList 走 display 模式，不显示删除按钮 */
const isReadonly = computed(() =>
  props.readonly || (attrs.disabled !== undefined && attrs.disabled !== false)
);

const restAttrs = computed(() => {
  // 模板编译后 :on-before-upload 会以 kebab-case 落入 attrs，两种写法都需剥离，
  // 否则会与显式绑定 mergeProps 合并成数组，导致 a-upload 的 onBeforeUpload 校验失效
  const {
    accept: _userAccept,
    autoUpload,
    onBeforeUpload: _userBeforeUpload,
    'on-before-upload': _userBeforeUploadKebab,
    showFileList: _userShowFileList,
    'show-file-list': _userShowFileListKebab,
    ...rest
  } = attrs;
  return rest;
});

/** 文件列表显隐：useFileList 模式隐藏 a-upload 默认列表，否则尊重用户透传 */
const showFileListValue = computed(() => {
  if (props.useFileList) {
    return false;
  }
  return (attrs.showFileList ?? attrs['show-file-list'] ?? true) as boolean;
});

const uploadStyle = computed(() => {
  const style: Record<string, string> = {
    '--file-upload-img-object-fit': props.imageStyle?.objectFit ?? 'contain'
  };
  if (props.imageStyle?.width) {
    style['--file-upload-img-width'] = props.imageStyle.width;
  }
  if (props.imageStyle?.height) {
    style['--file-upload-img-height'] = props.imageStyle.height;
  }
  return style;
});

/** 解析 px 字符串为数字（imageStyle 宽高 → AdFileList 图片项尺寸） */
const pxToNum = (value?: string): number | undefined => {
  const num = Number.parseInt(value || '', 10);
  return Number.isNaN(num) ? undefined : num;
};

/** 图片墙项尺寸：与 imageStyle / + 触发器宽高一致，缺省 80px 正方形 */
const imgWallSize = computed(() => ({
  width: pxToNum(props.imageStyle?.width) ?? 80,
  height: pxToNum(props.imageStyle?.height) ?? 80
}));

/** 上传前校验：文件类型、大小限制 + 透传用户自定义 onBeforeUpload */
const onBeforeUpload = async (file: File): Promise<boolean> => {
  if (!isAcceptedFileType(file, acceptValue.value)) {
    Message.error(`文件类型不符合要求，仅支持 ${acceptValue.value} 格式`);
    return false;
  }
  if (props.maxSize && file && file.size > props.maxSize) {
    Message.error(`文件大小不能超过 ${formatSize(props.maxSize)}`);
    return false;
  }
  // 父组件模板写 :on-before-upload 时编译为 kebab-case attr，两种写法都兼容读取
  const userBeforeUpload = (attrs.onBeforeUpload ?? attrs['on-before-upload']) as ((file: File) => boolean | Promise<boolean>) | undefined;
  if (typeof userBeforeUpload === 'function') {
    return await userBeforeUpload(file);
  }
  return true;
};

/** 文件详情解析（内置）：fileId → UploadFileResult 缓存，展示数据全部从这里取 */
const { fileMap, fetchFiles } = useFileDetail();

const innerFileList = ref<FileItem[]>([]);

/** uid → 文件 ID（emit 时据此还原 ID 数组） */
const idMap = new Map<string, string>();

/** 归一化绑定值为字符串 ID 数组 */
const normalizeIds = (value?: (string | number)[]): string[] =>
  (value || []).map((id) => String(id)).filter(Boolean);

/** 按 ID 数组重建文件列表（展示数据从 fileMap 取，解析不到时文件名回退为 ID 原文） */
function rebuildFromIds (ids: string[]) {
  idMap.clear();
  innerFileList.value = ids.map((id) => {
    const uid = generateUid();
    idMap.set(uid, id);
    const detail = fileMap.value.get(id);
    return {
      uid,
      name: detail?.fileName || id,
      url: detail?.url || '',
      status: 'done'
    } as FileItem;
  });
}

/** 监听外部值变化：ID 集合变化时先解析未缓存的详情，再重建列表 */
watch(
  () => props.modelValue,
  async (value: (string | number)[] | undefined) => {
    // 有文件正在上传（含 init 待上传）时跳过外部回写重置，避免截断进行中的上传
    if (innerFileList.value.some((item: FileItem) => item.status === 'uploading' || item.status === 'init')) {
      return;
    }
    const nextIds = normalizeIds(value);
    const currentIds = innerFileList.value.map((item: FileItem) => idMap.get(item.uid) || '');
    if (currentIds.join(',') === nextIds.join(',')) {
      return;
    }
    const missingIds = nextIds.filter((id) => !fileMap.value.has(id));
    if (missingIds.length) {
      // 解析失败不阻塞展示：对应条目文件名回退为 ID 原文
      try {
        await fetchFiles(missingIds);
      } catch {
        // 忽略解析失败，按未解析状态重建
      }
    }
    rebuildFromIds(nextIds);
  },
  { immediate: true, deep: true }
);

/**
 * 统一抛出值变化：按当前列表还原文件 ID 数组。
 */
function emitValue (list: FileItem[]) {
  const ids = list
    .filter((item: FileItem) => item.status === 'done')
    .map((item: FileItem) => idMap.get(item.uid))
    .filter((id): id is string => !!id);
  emit('update:modelValue', ids);
  emit('change', list);
}

/** useFileList 模式下组装 AdFileList 数据（详情从 fileMap 取，init 阶段 url 为 blob 本地预览地址） */
const adFileItems = computed<AdFileItem[]>(() =>
  innerFileList.value.map((item: FileItem) => {
    const id = idMap.get(item.uid);
    const detail = id ? fileMap.value.get(id) : undefined;
    return {
      id: item.uid,
      fileName: detail?.fileName || item.name || id || '',
      url: detail?.url || item.url || '',
      fileSuffix: detail?.fileSuffix,
      fileSize: detail?.fileSize,
      uploaderName: detail?.uploaderName,
      uploadTime: detail?.uploadTime,
      type: detail?.type || 'default',
      status: item.status === 'done' || item.status === 'error' ? item.status : 'uploading',
      progress: Math.round((item.percent ?? 0) * 100)
    };
  })
);

/** useFileList 模式下删除文件：移除列表项并同步 v-model */
const onRemoveFile = (file: AdFileItem) => {
  const uid = String(file.id);
  const nextList = innerFileList.value.filter((item: FileItem) => item.uid !== uid);
  idMap.delete(uid);
  innerFileList.value = nextList;
  emitValue(nextList);
};

const onChange = (fileList: FileItem[]) => {
  // a-upload 内部重建 FileItem 时可能丢 url（非图片上传成功后），用文件详情回填预览地址
  innerFileList.value = fileList.map((item: FileItem) => {
    if (item.url) {
      return item;
    }
    const id = idMap.get(item.uid);
    const detail = id ? fileMap.value.get(id) : undefined;
    return detail?.url ? { ...item, url: detail.url } : item;
  });
  // 上传中（含 init 待上传）不同步 v-model：init 阶段 url 还是 blob 本地预览地址，
  // 提前抛出会触发外部 v-model 回写截断文件列表（多选时只剩第一张）
  if (!fileList.some((item: FileItem) => item.status === 'uploading' || item.status === 'init')) {
    emitValue(fileList);
  }
};

/**
 * 默认自定义上传逻辑：multipart/form-data 上传到基础文件服务。
 * 若用户传入 customRequest，则直接委托给用户逻辑。
 */
const realCustomRequest = (option: RequestOption): UploadRequest => {
  if (props.customRequest) {
    return props.customRequest(option);
  }

  const { fileItem, onSuccess, onError } = option;
  const file = fileItem?.file;
  if (!file) {
    onError(new Error('未找到待上传文件'));
    return {};
  }

  // 当前没有上传接口，默认上传直接失败
  const err = new Error('当前没有可用的上传接口');
  onError(err);
  emit('error', fileItem as FileItem, err);

  return {};
};
</script>

<style lang="less" scoped>
.file-upload-wrapper {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  width: 100%;

  // 默认 triggerPosition=bottom：列表在前，触发器在后（文件行模式在下方、图片墙在行尾）
  :deep(.arco-upload) {
    order: 2;
  }

  .file-upload-list {
    order: 1;
    width: 100%;
    margin-bottom: 12px;
  }

  .file-upload-tip {
    order: 3;
  }

  // triggerPosition=top：触发器在前（文件行模式在上方、图片墙在行首）
  &.file-upload-wrapper--top {
    :deep(.arco-upload) {
      order: 1;
    }

    .file-upload-list {
      order: 2;
      margin-top: 12px;
      margin-bottom: 0;
    }
  }

  // 图片墙模式：图片项与触发器同行，尺寸一致（随 imageStyle 变动）
  &.file-upload-wrapper--picture {
    .file-upload-list {
      width: auto;
      margin-right: 8px;
      margin-bottom: 0;
      margin-top: 0;
    }

    &.file-upload-wrapper--top .file-upload-list {
      margin-right: 0;
      margin-left: 8px;
    }
  }

  :deep(.arco-upload-list-picture) {
    width: var(--file-upload-img-width, 80px);
    height: var(--file-upload-img-height, 80px);
    border: 1px solid var(--color-border-1, #d3d4d6);

    img {
      width: 100%;
      height: 100%;
      object-fit: var(--file-upload-img-object-fit, contain);
    }
  }

  :deep(.arco-upload-list-picture-mask) {
    display: flex;
    align-items: center;
    justify-content: center;
    line-height: 1;
  }

  :deep(.arco-upload-list-picture-operation) {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
  }

  :deep(.arco-upload-list-picture-operation-icon) {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    font-size: 16px;
    line-height: 1;
    color: var(--color-white);
  }

  :deep(.arco-upload-picture-card) {
    min-width: var(--file-upload-img-width, 80px);
    width: var(--file-upload-img-width, 80px);
    height: var(--file-upload-img-height, 80px);
    border: 1px solid var(--color-border-1, #d3d4d6);
  }
  :deep(.arco-upload.arco-upload-type-picture-card.arco-upload-draggable) {
    width: auto;
  }
}

.file-upload-tip {
  width: 100%;
  margin-top: 12px;
  padding: 4px 0;
  font-size: 12px;
  color: var(--color-text-3);
  line-height: 1.5;
}
</style>
