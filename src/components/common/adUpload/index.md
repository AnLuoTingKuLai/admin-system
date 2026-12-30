# AdUpload 通用文件上传

> AI 提示：多个业务页面需要「文件上传」时复用本组件，不要各页面单独写上传逻辑。

## 何时使用

| 场景 | 是否使用 |
|------|---------|
| 需要上传文件到基础文件服务（持久化保存，返回文件 ID） | ✅ 推荐 |
| 需要使用 Arco Upload 能力但需统一默认上传接口/行为 | ✅ 推荐 |
| 需要完全自定义上传逻辑（customRequest） | ✅ 支持 |
| 仅使用 Arco Upload 原生能力且无需默认接口 | ❌ 直接用 `a-upload` |

## 组件描述

- 路径：`src/components/common/adUpload/index.vue`
- 使用方式：按需局部引入 `@/components/common/adUpload/index.vue`
- 基于 `@arco-design/web-vue` 的 `a-upload` 二次封装。
- 默认上传地址：`/v1/basic/file/upload`，以 `multipart/form-data` 方式提交 `file` 字段，可用 `type` prop 传业务类型编码（如 contract）。
- 继承 Arco Upload 所有 Props、事件与插槽；未显式声明的属性均通过 `$attrs` 透传。
- `v-model` 统一绑定**文件 ID 数组**（单文件为长度 1 的数组）；组件内置 `useFileDetail`，自动调 `/v1/basic/file/listByIds` 把 ID 解析成文件详情用于展示（文件名、预览地址、大小、上传人、上传时间、渠道），业务方无需自行组装文件数据。

## 数据约定

- 绑定值：`(string | number)[]` 文件 ID 数组；`update:modelValue` 恒抛 `string[]`。
- 上传成功后组件自动把新文件 ID 追加进绑定数组；删除自动移除。
- 回显只需把服务端给的文件 ID 数组绑进来，组件自动解析展示；解析不到的 ID 条目文件名回退为 ID 原文。
- 非上传的外部链接文件（只有 url、没有文件 ID）不进入绑定，由业务侧另行展示/处理（参考影片管理的外链图片处理）。
- 需要完整文件详情时，用 `@success(fileItem, response: UploadFileResult)` 事件获取，或业务侧自行使用 `src/hooks/useFileDetail.ts`。

## 用法

### 基础用法（非图片文件）

```vue
<template>
  <FileUpload
    v-model="fileIds"
    :limit="5"
    multiple
    tip="非图片文件以文件行展示，含类型图标、预览与删除"
  />
</template>

<script setup lang="ts">
const fileIds = ref<string[]>([]);
// 上传后：['1786006546292679']
</script>
```

### 图片墙

```vue
<FileUpload
  v-model="photoIds"
  accept=".png,.jpg,.jpeg"
  list-type="picture-card"
  :limit="3"
  multiple
  tip="图片墙展示，hover 显示居中的预览 / 删除按钮"
/>
```

图片墙默认只展示图片，hover 时出现半透明黑纱 + 居中的预览 / 删除图标；「+」触发器在图片行尾，尺寸随 `imageStyle` 联动。

### 数据回显

```vue
<FileUpload
  v-model="backfillIds"
  :limit="5"
  multiple
/>
```

```ts
// 服务端给的文件 ID 数组直接绑定，组件自动解析详情（图片缩略图 + 文件行混合展示）
const backfillIds = ref<string[]>(['1001', '1002']);
```

### 只读模式

```vue
<FileUpload
  :model-value="backfillIds"
  readonly
/>
```

`readonly`（或 `disabled`）隐藏上传入口与删除按钮，保留预览 / 下载。

### 触发器位置

```vue
<!-- 默认 bottom：触发器在列表后（文件行模式在下方、图片墙在行尾） -->
<FileUpload v-model="fileIds" />
<!-- top：触发器在列表前 -->
<FileUpload v-model="fileIds" trigger-position="top" />
```

### 监听上传成功/失败

```vue
<FileUpload
  v-model="fileIds"
  @success="onSuccess"
  @error="onError"
  @change="onChange"
/>
```

### 回退 a-upload 原生文件列表

```vue
<FileUpload
  v-model="fileIds"
  :use-file-list="false"
  :limit="5"
  multiple
/>
```

默认隐藏 a-upload 自带文件列表，统一改用 `AdFileList` 渲染（图片墙 + 文件行），删除按钮内置并自动同步 `v-model`；传 `:use-file-list="false"` 可回退 a-upload 原生列表展示。

### 完全自定义上传逻辑

```vue
<FileUpload
  v-model="fileIds"
  :custom-request="customRequest"
/>
```

```ts
import type { RequestOption, UploadRequest } from '@arco-design/web-vue';

const customRequest = (option: RequestOption): UploadRequest => {
  // 自定义上传逻辑
  return {};
};
```

## API

### Props

| 参数名 | 描述 | 类型 | 默认值 |
|--------|------|------|--------|
| modelValue / v-model | 绑定文件 ID 数组（统一数组，单文件为长度 1 的数组） | `(string \| number)[]` | - |
| action | 上传接口地址 | string | `/v1/basic/file/upload` |
| type | 业务类型编码，作为 query 参数随上传提交 | string | - |
| customRequest | 自定义上传请求，传入时覆盖默认上传逻辑 | `(option: RequestOption) => UploadRequest` | - |
| imageStyle | 图片展示样式（仅在 `list-type="picture-card"` 等图片模式下生效） | `{ width?: string; height?: string; objectFit?: 'cover' \| 'contain' \| 'fill' \| 'none' }` | `{ objectFit: 'contain' }` |
| tip | 底部提示文案 | string | - |
| useFileList | 使用 AdFileList 渲染文件列表（隐藏 a-upload 默认列表），传 `false` 回退原生列表 | boolean | `true` |
| readonly | 只读模式：隐藏上传入口与删除按钮，保留下载；是否预览由 `showPreview` 控制 | boolean | `false` |
| showPreview | 是否显示预览；`false` 时文件列表只保留下载，不打开站内/新标签预览 | boolean | `true` |
| triggerPosition | 触发器位置：`bottom` 在列表后、`top` 在列表前 | `'top' \| 'bottom'` | `'bottom'` |

> 其他所有 Arco Upload 的 Props 均通过 `$attrs` 透传，如 `accept`、`limit`、`multiple`、`listType`、`disabled`、`fileList`、`autoUpload` 等。

### Events

| 事件名 | 描述 | 参数 |
|--------|------|------|
| update:modelValue | 绑定值变化时触发 | `(value: string[])` 文件 ID 数组 |
| change | 文件列表变化时触发 | `(fileList: FileItem[])` |
| success | 单个文件上传成功时触发 | `(fileItem: FileItem, response: UploadFileResult)` |
| error | 单个文件上传失败时触发 | `(fileItem: FileItem, error: unknown)` |

> 其他所有 Arco Upload 的事件均通过 `$attrs` 透传，如 `progress`、`exceedLimit` 等。

### Slots

| 插槽名 | 描述 |
|--------|------|
| default | 触发上传区域的默认内容；不传时 Arco Upload 会渲染自带上传按钮 |
| upload-button | 自定义上传按钮（listType 为 picture-card 时有效） |
| extra | 额外提示内容 |
| 其他 | Arco Upload 支持的具名插槽均通过 `a-upload` 原生透传 |

### 默认上传返回

调用 `/v1/basic/file/upload` 成功时，接口返回（与 Apifox「基础服务-文件」FileResponse 对齐）：

```ts
interface UploadFileResult {
  id: string;           // 文件ID（组件自动追加进 v-model 数组）
  fileName: string;     // 原始文件名
  objectKey: string;    // OSS 对象 key
  url: string;          // 临时签名 URL（组件用于预览/展示）
  fileSize?: number;    // 文件大小（字节）
  fileSuffix?: string;  // 文件后缀名，如 .docx/.png
  type?: string;        // 业务类型编码
  uploaderId?: number;  // 上传人用户ID
  uploaderName?: string; // 上传人姓名
  uploadTime?: string;  // 上传时间
}
```

上传结果同时写入组件内置的详情缓存，展示数据（文件名/预览地址/元信息）无需再次请求。
