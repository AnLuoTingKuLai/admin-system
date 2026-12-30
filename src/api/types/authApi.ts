/**
 * 认证授权接口类型：登录获取令牌、获取当前用户菜单与权限。
 * 以 PermissionTreeNode 为菜单主实体，其余通过索引引用同源。
 */

/** 登录请求参数 */
export interface PostLoginParams {
  /** 登录账号（用户名 / 手机号 / 邮箱） */
  username?: string;
  /** 登录密码 */
  password?: string;
  /** 客户端类型 */
  clientType?: 'admin';
}

/** 登录成功返回：当前只下发令牌相关字段 */
export interface PostLoginResult {
  /** JWT 访问令牌 */
  accessToken: string;
  /** 刷新令牌 */
  refreshToken: string;
  /** accessToken 有效时长，单位秒 */
  expiresIn: number;
  /** 令牌类型，固定为 Bearer */
  tokenType: string;
}

/** 权限树节点（菜单 / 目录 / 按钮） */
export interface PermissionTreeNode {
  /** 权限资源唯一 ID */
  id: string | number;
  /** 父级权限资源 ID；根节点为 0 */
  parentId: string | number;
  /** 权限编码，与前端路由 name 对齐 */
  code: string;
  /** 权限名称 */
  name: string;
  /** 节点类型：catalog / menu / button */
  type: 'catalog' | 'menu' | 'button';
  /** 同级排序号，数值越大越靠前 */
  sortNo: number;
  /** iconfont 图标类名 */
  icon?: string;
  /** 子权限节点 */
  children?: PermissionTreeNode[];
}

/** 当前用户菜单与权限 */
export interface GetAuthMeResult {
  /** 统一权限树，用于生成侧栏菜单与动态路由 */
  permissionTree: PermissionTreeNode[];
  /** 当前用户拥有的按钮和接口权限编码 */
  permissions: string[];
}
