/**
 * 组件演示用户列表接口类型。
 * 以 DemoUserRow 为列表主实体，分页入参/出参通过索引引用同源字段。
 */

/** 用户状态：1=启用，2=停用 */
export type DemoUserStatus = 1 | 2;

/** 用户列表行 */
export interface DemoUserRow {
  /** 用户 ID */
  id: number;
  /** 用户名字 */
  userName: string;
  /** 用户手机号 */
  phone: string;
  /** 登录账号 */
  account: string;
  /** 所属部门 */
  deptName: string;
  /** 角色 */
  roleName: string;
  /** 状态 */
  status: DemoUserStatus;
  /** 更新时间 */
  updateTime: string;
}

/** 用户分页查询入参：page / pageSize 由 AdTableList 注入 */
export interface GetDemoUserPageParams {
  /** 用户名字关键词，空则不过滤 */
  userName?: string;
  /** 状态，空则不过滤 */
  status?: DemoUserStatus | '';
  /** 当前页码 */
  page?: number;
  /** 每页条数 */
  pageSize?: number;
}

/** 用户分页查询结果，字段对齐 AdTableList 的 total / page / page_size */
export interface GetDemoUserPageResult {
  /** 当前页列表 */
  data: DemoUserRow[];
  /** 筛选后的总条数 */
  total: number;
  /** 当前页码 */
  page: number;
  /** 每页条数 */
  page_size: number;
}
