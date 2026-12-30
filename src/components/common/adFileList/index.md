# AdFileList 链接文件展示

> AI 提示：需要展示「已上传的链接文件」（图片/文档/PDF 等）时复用本组件，不要各页面单独写文件列表。

## 何时使用

| 场景 | 是否使用 |
|------|---------|
| 详情页/表单回显已上传文件（后端返回的文件数组直接传入） | ✅ 推荐 |
| 纯图片墙展示，点击放大预览 | ✅ 推荐 |
| 配合 AdUpload 组成完整上传组件 | ✅ 用 AdUpload 的 `useFileList` |
| 需要上传交互（选择/上传文件） | ❌ 用 `AdUpload` |

## 组件描述

- 路径：`src/components/common/adFileList/index.vue`
- 使用方式：`import { AdFileList } from '@/components/common'`
- 展示模式自动判定：`list` 全是图片 → 图片墙（`imageSize`²，contain 完整显示，无元信息，点击经 `a-image-preview-group` 放大）；含非图片 → 统一文件列表行，图片以缩略图替代类型图标位置。
- 文件行：图片缩略图或桌面风格类型图标（彩色折角 + 扩展名文字）+ 文件名 + 元信息 + 操作按钮。
- 预览按钮仅对浏览器可直接预览的类型（图片/pdf/txt/md）显示，新标签页打开 `url`；doc/xls 等只保留下载，复用 `@/utils/download` 的 `downloadFile`。合同附件等场景传 `:show-preview="false"`，不展示预览，统一下载到本地。
- 上传渠道（`type`）内置默认映射 `{ dingtalk: '钉钉上传', contract: '合同上传', film: '影片上传' }`，`typeMap` 可扩充/覆盖。
- 删除按钮仅上传模式（`mode="upload"`，由 AdUpload `useFileList` 传入）显示：文件行操作区显示「删除」、图片墙项 hover 显示居中操作遮罩（眼睛图标预览 + 删除图标）；展示模式无删除入口；点击仅触发 `remove` 事件，数据由消费方移除。

## 用法

### 基础用法（后端返回数组直接传入）

```vue
<template>
  <AdFileList :list="fileList" />
</template>

<script setup lang="ts">
import { AdFileList } from '@/components/common';
import type { AdFileItem } from '@/components/common';

const fileList = ref<AdFileItem[]>([]);
</script>
```

### 渠道文案扩充 + 事件监听

```vue
<AdFileList
  :list="fileList"
  :type-map="{ contract: '合同附件' }"
  @preview="onPreview"
  @download="onDownload"
/>
```

`type` 内置映射 `{ dingtalk: '钉钉上传', contract: '合同上传', film: '影片上传' }` 无需传入；`type-map` 仅用于扩充或覆盖内置映射。展示模式无删除按钮；删除仅存在于上传模式（AdUpload `useFileList`），`remove` 事件触发后由消费方从数组中移除该项。如需更多操作按钮，用 `actions` 插槽追加：

```vue
<AdFileList :list="fileList">
  <template #actions="{ item }">
    <a-link @click="onViewDetail(item)">详情</a-link>
  </template>
</AdFileList>
```

### 与 AdUpload 组合（完整上传组件）

示例中 `FileUpload` 即 `AdUpload`：`import { AdUpload as FileUpload } from '@/components/common';`

```vue
<FileUpload
  v-model="files"
  use-file-list
  :limit="5"
  multiple
/>
```

## API

### Props

| 参数名 | 描述 | 类型 | 默认值 |
|--------|------|------|--------|
| list | 文件数组，结构与后端返回对齐 | `AdFileItem[]` | `[]` |
| imageSize | 图片墙缩略图边长(px) | number | `100` |
| showMeta | 是否显示元信息行（纯图片场景自动忽略） | boolean | `true` |
| showActions | 是否显示默认操作按钮（预览/下载） | boolean | `true` |
| showPreview | 是否显示预览；`false` 时不展示预览入口，只保留下载 | boolean | `true` |
| mode | 展示模式：display 纯展示（无删除按钮）；upload 上传模式（内置删除按钮），由 AdUpload useFileList 传入 | `'display' \| 'upload'` | `'display'` |
| typeMap | `type` 编码 → 显示文案映射，与内置映射（dingtalk/contract）合并，同 key 优先取此处 | `Record<string, string>` | `{}` |

### AdFileItem

| 字段 | 描述 | 类型 | 必填 |
|------|------|------|------|
| id | 文件ID | `number \| string` | 是 |
| fileName | 原始文件名 | string | 是 |
| url | 临时签名 URL（展示/预览/下载） | string | 是 |
| objectKey | OSS 对象 key | string | 否 |
| fileSize | 文件大小（字节） | number | 否 |
| fileSuffix | 文件后缀名，如 `.docx`（类型判定优先取它） | string | 否 |
| type | 业务类型编码，即上传渠道 | string | 否 |
| uploaderId | 上传人用户ID | `number \| string` | 否 |
| uploaderName | 上传人姓名 | string | 否 |
| uploadTime | 上传时间 | string | 否 |
| status | 展示状态 | `'done' \| 'uploading' \| 'error'` | 否（默认 done） |
| progress | 上传中进度（0-100） | number | 否 |
| （扩展字段） | 业务扩展字段，随事件/插槽原样回传 | any | 否 |

### Events

| 事件名 | 描述 | 参数 |
|--------|------|------|
| preview | 点击预览时触发（默认新标签页行为仍执行；仅文件行按钮触发，图片墙放大不触发） | `(item: AdFileItem)` |
| download | 点击下载时触发（默认下载行为仍执行） | `(item: AdFileItem)` |
| remove | 点击内置删除按钮时触发（仅 `mode="upload"` 上传模式有入口），组件不自行移除数据 | `(item: AdFileItem)` |

### Slots

| 插槽名 | 描述 | 作用域 |
|--------|------|--------|
| actions | 在默认按钮后追加操作按钮（删除已内置，仅上传模式显示），仅文件列表行生效 | `{ item, index }`（index 为列表下标，定位请优先用 item.id） |
| empty | 空列表占位 | - |
