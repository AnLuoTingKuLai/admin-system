/**
 * FileUpload 组件类型定义
 */
import type { FileItem, RequestOption, UploadRequest } from '@arco-design/web-vue';

/** 上传成功后返回的文件信息（当前无上传接口，结构保留给组件展示） */
export interface UploadFileResult {
  /** 文件ID */
  id: string;
  /** 原始文件名 */
  fileName: string;
  /** OSS 对象 key，对象在存储桶中的唯一标识，默认作为业务保存值 */
  objectKey: string;
  /** 临时签名 URL，带签名，有效期内可直接访问受限资源（组件默认用于预览/展示） */
  url: string;
  /** 文件大小，单位字节 */
  fileSize?: number;
  /** 文件后缀名，如 .docx/.txt/.png */
  fileSuffix?: string;
  /** 业务类型编码 */
  type?: string;
  /** 上传人用户ID */
  uploaderId?: number;
  /** 上传人姓名 */
  uploaderName?: string;
  /** 上传时间 */
  uploadTime?: string;
}

/** FileUpload Props */
export interface FileUploadProps {
  /** 绑定文件 ID 数组（统一数组，单文件为长度 1 的数组）；组件内部自动调 listByIds 解析详情用于展示 */
  modelValue?: (string | number)[];
  /** 允许上传的文件类型，支持扩展名、MIME 类型和类型通配符 */
  accept?: string;
  /** 上传接口地址，默认 /v1/basic/file/upload */
  action?: string;
  /** 业务类型编码（可选，如 film），作为 form 字段随 body 提交 */
  type?: string;
  /** 自定义上传请求，传入时覆盖默认上传逻辑 */
  customRequest?: (option: RequestOption) => UploadRequest;
  /** 图片展示样式，默认 object-fit: contain */
  imageStyle?: {
    width?: string;
    height?: string;
    objectFit?: 'cover' | 'contain' | 'fill' | 'none';
  };
  /** 底部提示文案 */
  tip?: string;
  /** 单个文件大小限制，单位：字节（Byte） */
  maxSize?: number;
  /** 使用 AdFileList 渲染文件列表（图片墙 + 文件行），默认 true；传 false 回退 a-upload 默认列表 */
  useFileList?: boolean;
  /** 只读模式：隐藏上传入口与删除按钮，保留下载；是否预览由 showPreview 控制 */
  readonly?: boolean;
  /** 是否显示预览；关闭后文件列表只保留下载，不打开站内/新标签预览 */
  showPreview?: boolean;
  /** 触发器位置：bottom 在列表后（文件行模式在下方、图片墙在行尾），top 在列表前，默认 bottom */
  triggerPosition?: 'top' | 'bottom';
}

/** FileUpload Emits */
export interface FileUploadEmits {
  /** 值变化时触发（兼容 v-model），恒为文件 ID 字符串数组 */
  (e: 'update:modelValue', value: string[]): void;
  /** 单个文件上传成功时触发 */
  (e: 'success', fileItem: FileItem, response: UploadFileResult): void;
  /** 单个文件上传失败时触发 */
  (e: 'error', fileItem: FileItem, error: unknown): void;
  /** 文件列表变化时触发 */
  (e: 'change', fileList: FileItem[]): void;
}
