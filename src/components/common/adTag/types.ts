/** AdTag 与外部交互的业务值：单个枚举 key，或多选时的 key 数组。 */
export type AdTagValue = string | number | boolean | undefined | null;

/** AdTag 选项：与项目 constants 中 MAP_LIST 的 key/name/color 结构保持一致。 */
export interface AdTagOption {
  key: string | number | boolean;
  name: string;
  color?: string;
}
