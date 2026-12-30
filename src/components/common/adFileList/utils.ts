/**
 * AdFileList 组件纯工具函数：与组件状态无关，可独立复用。
 */
import type { AdFileItem } from './types';

/** 图片扩展名集合（命中则进入图片墙） */
const IMAGE_SUFFIX_LIST = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg'];

/** 浏览器可直接预览的扩展名集合：预览按钮仅对这些类型展示（doc/xls 等只会触发下载，不给预览入口） */
const PREVIEWABLE_SUFFIX_LIST = [...IMAGE_SUFFIX_LIST, 'pdf', 'txt', 'md'];

/** 文件类型图标映射：桌面文件风格（彩色折角 + 扩展名文字） */
export const FILE_TYPE_MAP: Record<string, { label: string; color: string }> = {
  pdf: { label: 'PDF', color: '#f53f3f' },
  doc: { label: 'DOC', color: '#165dff' },
  docx: { label: 'DOC', color: '#165dff' },
  xls: { label: 'XLS', color: '#00b42a' },
  xlsx: { label: 'XLS', color: '#00b42a' },
  csv: { label: 'CSV', color: '#00b42a' },
  ppt: { label: 'PPT', color: '#ff7d00' },
  pptx: { label: 'PPT', color: '#ff7d00' },
  zip: { label: 'ZIP', color: '#f7ba1e' },
  rar: { label: 'RAR', color: '#f7ba1e' },
  '7z': { label: '7Z', color: '#f7ba1e' },
  txt: { label: 'TXT', color: '#86909c' },
  md: { label: 'MD', color: '#86909c' },
  mp4: { label: 'MP4', color: '#722ed1' },
  mov: { label: 'MOV', color: '#722ed1' },
  avi: { label: 'AVI', color: '#722ed1' },
  mkv: { label: 'MKV', color: '#722ed1' },
  mp3: { label: 'MP3', color: '#0fc6c2' },
  wav: { label: 'WAV', color: '#0fc6c2' },
  aac: { label: 'AAC', color: '#0fc6c2' }
};

/** 兜底文件图标（未知类型：取扩展名原文，无扩展名显示 FILE） */
export const DEFAULT_FILE_ICON = { label: 'FILE', color: '#86909c' };

/**
 * 解析文件后缀（小写、去点，多点后缀取首段，如 .tar.gz → tar）：优先 fileSuffix，兜底从 fileName 取扩展名；
 * fileName 无扩展名时返回空串
 */
export const getFileSuffix = (item: Pick<AdFileItem, 'fileName' | 'fileSuffix'>): string => {
  if (item.fileSuffix?.trim()) {
    const [suffix = ''] = item.fileSuffix.trim().replace(/^\./, '').split('.');
    return suffix.toLowerCase();
  }
  // 剥离 query/hash 后取扩展名（签名 URL 场景 fileName 可能带参数）
  const [name = ''] = (item.fileName || '').split(/[?#]/);
  const dotIndex = name.lastIndexOf('.');
  return dotIndex > 0 ? name.slice(dotIndex + 1).toLowerCase() : '';
};

/** 判断是否为图片文件 */
export const isImageFile = (item: Pick<AdFileItem, 'fileName' | 'fileSuffix'>): boolean =>
  IMAGE_SUFFIX_LIST.includes(getFileSuffix(item));

/** 判断文件是否可在浏览器直接预览（图片 / pdf / txt / md） */
export const isPreviewableFile = (item: Pick<AdFileItem, 'fileName' | 'fileSuffix'>): boolean =>
  PREVIEWABLE_SUFFIX_LIST.includes(getFileSuffix(item));

/** 获取文件类型图标配置（label 最多 4 字符，大写展示） */
export const getFileTypeIcon = (
  item: Pick<AdFileItem, 'fileName' | 'fileSuffix'>
): { label: string; color: string } => {
  const suffix = getFileSuffix(item);
  const icon = FILE_TYPE_MAP[suffix] ?? {
    label: suffix || DEFAULT_FILE_ICON.label,
    color: DEFAULT_FILE_ICON.color
  };
  return { label: icon.label.slice(0, 4).toUpperCase(), color: icon.color };
};
