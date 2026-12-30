/** 登录请求参数（当前无接口，仅作为本地登录入参） */
export interface PostLoginParams {
  /** 登录账号（用户名 / 手机号 / 邮箱） */
  username?: string;
  /** 登录密码 */
  password?: string;
  /** 客户端类型 */
  clientType?: 'admin';
}

export interface UserState {
  /** 访问令牌（兼容旧逻辑，等同于 accessToken） */
  token?: string;
  /** 用户 ID */
  userId?: string | number;
  /** 用户名 */
  userName?: string;
  /** 真实姓名 */
  realName?: string;
  /** 所属部门 ID */
  deptId?: string | number;
  /** 所属部门名称 */
  deptName?: string;
  /** 角色 ID 列表 */
  roleIds?: (string | number)[];
  /** 是否强制修改密码 */
  forceChangePassword?: boolean;
  /** JWT 访问令牌 */
  accessToken?: string;
  /** 刷新令牌 */
  refreshToken?: string;
  /** 令牌有效时长 */
  expiresIn?: number;
  /** 令牌类型 */
  tokenType?: string;
  /** 当前用户拥有的按钮和接口权限编码 */
  permissions?: string[];
}
