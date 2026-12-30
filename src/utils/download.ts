/**
 * 文件下载工具：在新标签页打开下载地址，避免当前页跳转。
 */
export const downloadFile = (url: string, fileName = '文件下载') => {
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.download = fileName;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
