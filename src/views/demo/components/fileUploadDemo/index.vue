<template>
  <!-- FileUpload 通用文件上传演示 -->
  <AdMainContent>
  <a-card
    title="FileUpload 通用文件上传"
    class="demo-card"
  >
    <div class="demo-row">
      <span class="demo-label">文件上传（非图片）：</span>
      <FileUpload
        v-model="fileIds"
        :limit="5"
        multiple
        tip="非图片文件以文件行展示，含类型图标、预览与删除"
        @success="onUploadSuccess"
        @error="onUploadError"
      />
    </div>
    <div class="demo-row mt-12px">
      <span class="demo-label">图片上传：</span>
      <FileUpload
        v-model="photoIds"
        accept=".png,.jpg,.jpeg"
        list-type="picture-card"
        :limit="3"
        multiple
        tip="图片墙展示，hover 显示居中的预览 / 删除按钮"
      />
    </div>
    <div class="demo-row mt-12px">
      <span class="demo-label">数据回显：</span>
      <FileUpload
        v-model="backfillIds"
        :limit="5"
        multiple
        tip="绑定 { fileId, url } 数组直接回显：图片缩略图 + 文件行混合"
      />
    </div>
    <div class="demo-row mt-12px">
      <span class="demo-label">只读模式：</span>
      <FileUpload
        :model-value="backfillIds"
        readonly
        tip="readonly：隐藏上传入口与删除按钮，保留预览 / 下载"
      />
    </div>
    <div class="demo-row mt-12px">
      <span class="demo-label">limit 上限测试（limit=2，监听 exceed-limit）：</span>
      <FileUpload
        v-model="limitTestIds"
        :limit="2"
        multiple
        tip="limit=2：达到 2 个后上传按钮应消失；一次多选 3 个应被整体拒绝并触发 exceed-limit"
        @exceed-limit="onExceedLimit"
      />
      <div class="demo-value">
        当前 {{ limitTestIds.length }}/2，值：{{ limitTestIds }}，超量被拒次数：{{ exceedCount }}
      </div>
    </div>
    <div class="demo-row mt-12px">
      <span class="demo-label">原生 a-upload 对照（limit=2，不经 AdUpload 包装）：</span>
      <a-upload
        v-model:file-list="nativeFileList"
        :limit="2"
        multiple
        :custom-request="nativeUploadRequest"
        @exceed-limit="onExceedLimit"
      />
      <div class="demo-value">原生列表数量：{{ nativeFileList.length }}（达到 2 后「+」应消失）</div>
    </div>
    <div class="demo-row mt-12px">
      <span class="demo-label">图片墙 limit 测试（limit=2）：</span>
      <FileUpload
        v-model="limitPhotoIds"
        accept=".png,.jpg,.jpeg"
        list-type="picture-card"
        :limit="2"
        multiple
        tip="图片墙：达到 2 个后「+」触发器应消失"
        @exceed-limit="onExceedLimit"
      />
      <div class="demo-value">图片墙当前 {{ limitPhotoIds.length }}/2，值：{{ limitPhotoIds }}</div>
    </div>
    <div class="demo-value">文件上传值：{{ fileIds }}</div>
    <div class="demo-value">图片上传值：{{ photoIds }}</div>
    <div class="demo-value">回显值：{{ backfillIds }}</div>
  </a-card>
  </AdMainContent>
</template>

<script setup lang="ts">
/**
 * FileUpload 通用文件上传演示
 */
import type { FileItem, RequestOption } from '@arco-design/web-vue';
import { AdUpload as FileUpload } from '@/components/common';
import '../../styles/demo.less';

defineOptions({ name: 'FileUploadDemo' });

/** 文件上传值演示（统一绑定文件 ID 数组，组件内置 listByIds 解析展示） */
const fileIds = ref<string[]>([]);
const photoIds = ref<string[]>([]);
/** 回显演示：直接绑定文件 ID 数组，组件自动解析详情 */
const backfillIds = ref<string[]>(['1001', '1002']);

/** limit 上限测试：AdUpload 文件行 / 图片墙 + 原生 a-upload 对照 */
const limitTestIds = ref<string[]>([]);
const limitPhotoIds = ref<string[]>([]);
const nativeFileList = ref<FileItem[]>([]);
const exceedCount = ref(0);

const onUploadSuccess = (fileItem: unknown, response: unknown) => {
  Message.success(`文件 "${(fileItem as { name?: string }).name || ''}" 上传成功`);
  console.log('upload success:', response);
};

const onUploadError = (fileItem: unknown, error: unknown) => {
  Message.error(`文件 "${(fileItem as { name?: string }).name || ''}" 上传失败`);
  console.error('upload error:', error);
};

/** Arco 超量时只 emit exceedLimit（透传），业务方不监听则无任何提示 */
const onExceedLimit = (fileList: FileItem[], files: File[]) => {
  exceedCount.value += 1;
  Message.warning(`超出 limit 上限：当前 ${fileList.length} 个，本次 ${files.length} 个文件被整体拒绝`);
};

/** 原生 a-upload 对照：立即成功，避免真实上传 */
const nativeUploadRequest = (option: RequestOption) => {
  const { fileItem, onSuccess } = option;
  onSuccess({ id: `native-${Date.now()}`, fileName: fileItem?.name || '' });
  return {};
};
</script>
