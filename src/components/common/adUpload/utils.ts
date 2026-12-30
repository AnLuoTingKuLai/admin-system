/**
 * FileUpload 组件纯工具函数：与组件状态无关，可独立复用与测试。
 */

/** 生成文件列表项唯一 uid */
export const generateUid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

/** 格式化文件大小：不足 1MB 按 KB 展示，否则按 MB 展示 */
export const formatSize = (bytes: number): string => {
  const kb = bytes / 1024;
  if (kb < 1024) {
    return Number.isInteger(kb) ? `${kb}K` : `${kb.toFixed(1)}K`;
  }
  const mb = kb / 1024;
  return Number.isInteger(mb) ? `${mb}M` : `${mb.toFixed(1)}M`;
};

/**
 * 判断文件是否符合 accept 声明的扩展名、MIME 类型或类型通配符
 * @param {File} file - 待校验文件
 * @param {string} accept - accept 声明（扩展名 / MIME 类型 / 类型通配符，逗号分隔），为空时不限制
 * @returns {boolean} 是否符合 accept 声明
 */
export const isAcceptedFileType = (file: File, accept: string): boolean => {
  const acceptTypes = accept
    ?.split(',')
    .map((type) => type.trim().toLowerCase())
    .filter(Boolean) ?? [];
  if (acceptTypes.length === 0) {
    return true;
  }

  const fileName = file.name.toLowerCase();
  const fileType = file.type.toLowerCase();
  return acceptTypes.some((acceptType) => {
    if (acceptType.startsWith('.')) {
      return fileName.endsWith(acceptType);
    }
    if (acceptType.endsWith('/*')) {
      return fileType.startsWith(acceptType.slice(0, -1));
    }
    return fileType === acceptType;
  });
};
