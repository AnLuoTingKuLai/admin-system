/**
 * 文件详情解析 hook：按文件 ID 批量查询文件信息。
 * 当前系统没有文件接口，fetchFiles 只返回已缓存项。
 */
import type { UploadFileResult } from '@/components/common/adUpload/types';

/**
 * 文件详情解析（手动触发型）
 * @returns fileMap 已解析的文件详情缓存（key 为文件 ID）；loading 请求中标记；fetchFiles 拉取详情；clearFiles 清空缓存
 */
export const useFileDetail = () => {
  /** 已解析的文件详情缓存：key 为文件 ID，重复 fetchFiles 时跳过已缓存项 */
  const fileMap = ref<Map<string, UploadFileResult>>(new Map());

  const loading = ref(false);

  /**
   * 按 ID 批量拉取文件详情：当前无接口，只返回缓存中已有的文件
   * @param ids 文件 ID 列表
   */
  const fetchFiles = async (ids: (string | number)[]): Promise<UploadFileResult[]> => {
    const idList = [...new Set(ids.map((id) => String(id)).filter(Boolean))];
    return idList
      .map((id) => fileMap.value.get(id))
      .filter((file): file is UploadFileResult => !!file);
  };

  /** 清空缓存（表单彻底重置时调用，避免与上一次数据串用） */
  const clearFiles = () => {
    fileMap.value.clear();
  };

  return { fileMap, loading, fetchFiles, clearFiles };
};
