/**
 * AdFileList 组件类型定义
 */

/** 链接文件项（与后端返回结构对齐，业务侧拿到列表可原样传入） */
export interface AdFileItem {
  /** 文件ID */
  id: number | string;
  /** 原始文件名 */
  fileName: string;
  /** OSS 对象 key */
  objectKey?: string;
  /** 临时签名 URL，用于图片渲染/预览/下载 */
  url: string;
  /** 文件大小，单位字节 */
  fileSize?: number;
  /** 文件后缀名，如 .docx/.png */
  fileSuffix?: string;
  /** 业务类型编码（FileBizTypeEnum），即上传渠道 */
  type?: string;
  /** 上传人用户ID */
  uploaderId?: number | string;
  /** 上传人姓名 */
  uploaderName?: string;
  /** 上传时间 */
  uploadTime?: string;
  /** 展示状态，默认 done；与 AdUpload 组合时使用 */
  status?: 'done' | 'uploading' | 'error';
  /** 上传中进度百分比（0-100），status 为 uploading 时有效 */
  progress?: number;
  /** 业务扩展字段，随事件/插槽原样回传 */
  [key: string]: unknown;
}

/** AdFileList Emits */
export interface AdFileListEmits {
  /** 点击预览时触发（默认新标签页打开行为仍会执行，供埋点/接管） */
  (e: 'preview', item: AdFileItem): void;
  /** 点击下载时触发（默认下载行为仍会执行，供埋点/接管） */
  (e: 'download', item: AdFileItem): void;
  /** 点击内置删除按钮时触发（仅 mode="upload" 上传模式有点击入口），组件不自行移除数据，由消费方处理 */
  (e: 'remove', item: AdFileItem): void;
}
