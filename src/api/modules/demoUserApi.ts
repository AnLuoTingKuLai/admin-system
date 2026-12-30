/**
 * 组件演示用户列表接口。
 * 当前后端未接通，用 Promise 返回本地 mock 分页数据。
 */
import type {
  DemoUserRow,
  GetDemoUserPageParams,
  GetDemoUserPageResult
} from '@/api/types/demoUserApi';

/** 本地用户 mock 全量数据，供筛选、启停用、删除与分页切片 */
const DEMO_USER_ROW_LIST: DemoUserRow[] = [
  { id: 1, userName: '张三', phone: '13800138001', account: 'zhangsan', deptName: '产品部', roleName: '管理员', status: 1, updateTime: '2026-08-04 09:30:00' },
  { id: 2, userName: '李四', phone: '13800138002', account: 'lisi', deptName: '研发部', roleName: '开发', status: 1, updateTime: '2026-08-03 18:12:00' },
  { id: 3, userName: '王五', phone: '13800138003', account: 'wangwu', deptName: '运营部', roleName: '运营', status: 1, updateTime: '2026-08-03 11:05:00' },
  { id: 4, userName: '赵六', phone: '13800138004', account: 'zhaoliu', deptName: '商务部', roleName: '商务', status: 2, updateTime: '2026-08-02 16:40:00' },
  { id: 5, userName: '陈七', phone: '13800138005', account: 'chenqi', deptName: '研发部', roleName: '开发', status: 1, updateTime: '2026-08-02 10:18:00' },
  { id: 6, userName: '周八', phone: '13800138006', account: 'zhouba', deptName: '产品部', roleName: '产品', status: 1, updateTime: '2026-08-01 14:22:00' },
  { id: 7, userName: '吴九', phone: '13800138007', account: 'wujiu', deptName: '财务部', roleName: '财务', status: 2, updateTime: '2026-07-31 09:08:00' },
  { id: 8, userName: '郑十', phone: '13800138008', account: 'zhengshi', deptName: '人事部', roleName: '人事', status: 1, updateTime: '2026-07-30 17:55:00' },
  { id: 9, userName: '钱一', phone: '13800138009', account: 'qianyi', deptName: '研发部', roleName: '测试', status: 1, updateTime: '2026-07-29 13:20:00' },
  { id: 10, userName: '孙二', phone: '13800138010', account: 'suner', deptName: '运营部', roleName: '运营', status: 1, updateTime: '2026-07-28 08:46:00' },
  { id: 11, userName: '刘明', phone: '13800138011', account: 'liuming', deptName: '商务部', roleName: '商务', status: 2, updateTime: '2026-07-27 19:03:00' },
  { id: 12, userName: '黄婷', phone: '13800138012', account: 'huangting', deptName: '产品部', roleName: '产品', status: 1, updateTime: '2026-07-26 15:11:00' },
  { id: 13, userName: '林峰', phone: '13800138013', account: 'linfeng', deptName: '研发部', roleName: '开发', status: 1, updateTime: '2026-07-25 12:00:00' },
  { id: 14, userName: '何静', phone: '13800138014', account: 'hejing', deptName: '人事部', roleName: '人事', status: 1, updateTime: '2026-07-24 09:37:00' },
  { id: 15, userName: '高远', phone: '13800138015', account: 'gaoyuan', deptName: '财务部', roleName: '财务', status: 1, updateTime: '2026-07-23 16:28:00' },
  { id: 16, userName: '宋佳', phone: '13800138016', account: 'songjia', deptName: '运营部', roleName: '客服', status: 2, updateTime: '2026-07-22 10:14:00' },
  { id: 17, userName: '唐磊', phone: '13800138017', account: 'tanglei', deptName: '研发部', roleName: '测试', status: 1, updateTime: '2026-07-21 18:49:00' },
  { id: 18, userName: '许晴', phone: '13800138018', account: 'xuqing', deptName: '商务部', roleName: '商务', status: 1, updateTime: '2026-07-20 11:26:00' },
  { id: 19, userName: '邓超', phone: '13800138019', account: 'dengchao', deptName: '产品部', roleName: '管理员', status: 1, updateTime: '2026-07-19 14:05:00' },
  { id: 20, userName: '冯雪', phone: '13800138020', account: 'fengxue', deptName: '人事部', roleName: '人事', status: 1, updateTime: '2026-07-18 09:52:00' },
  { id: 21, userName: '曹阳', phone: '13800138021', account: 'caoyang', deptName: '财务部', roleName: '财务', status: 2, updateTime: '2026-07-17 17:33:00' },
  { id: 22, userName: '彭丽', phone: '13800138022', account: 'pengli', deptName: '运营部', roleName: '客服', status: 1, updateTime: '2026-07-16 13:41:00' },
  { id: 23, userName: '蒋浩', phone: '13800138023', account: 'jianghao', deptName: '研发部', roleName: '开发', status: 1, updateTime: '2026-07-15 08:19:00' }
];

/**
 * 分页查询用户列表。
 * 当前不请求远端：按用户名字、状态过滤后切片返回。
 * @param params 查询条件与分页参数
 */
export function getDemoUserPage (params: GetDemoUserPageParams): Promise<GetDemoUserPageResult> {
  const page = params.page && params.page > 0 ? params.page : 1;
  const pageSize = params.pageSize && params.pageSize > 0 ? params.pageSize : 20;
  const keyword = (params.userName || '').trim();

  const filteredList = DEMO_USER_ROW_LIST.filter((row) => {
    // 名字模糊匹配；状态空值表示未筛选
    if (keyword && !row.userName.includes(keyword)) {
      return false;
    }
    if (params.status && row.status !== params.status) {
      return false;
    }
    return true;
  });

  const startIndex = (page - 1) * pageSize;
  return Promise.resolve({
    data: filteredList.slice(startIndex, startIndex + pageSize),
    total: filteredList.length,
    page,
    page_size: pageSize
  });
}

/**
 * 切换用户状态：启用改为停用，停用改回启用。
 * @param id 用户主键
 */
export function postDemoUserToggleStatus (id: number): Promise<void> {
  const targetRow = DEMO_USER_ROW_LIST.find((row) => row.id === id);
  if (!targetRow) {
    return Promise.reject(new Error('用户不存在'));
  }

  targetRow.status = targetRow.status === 1 ? 2 : 1;
  targetRow.updateTime = '2026-08-04 09:30:00';
  return Promise.resolve();
}

/**
 * 重置用户密码。演示环境只返回成功，不改本地数据。
 * @param id 用户主键
 */
export function postDemoUserResetPassword (id: number): Promise<void> {
  const targetRow = DEMO_USER_ROW_LIST.find((row) => row.id === id);
  if (!targetRow) {
    return Promise.reject(new Error('用户不存在'));
  }
  return Promise.resolve();
}

/**
 * 删除用户。
 * @param id 用户主键
 */
export function postDemoUserDelete (id: number): Promise<void> {
  const targetIndex = DEMO_USER_ROW_LIST.findIndex((row) => row.id === id);
  if (targetIndex < 0) {
    return Promise.reject(new Error('用户不存在'));
  }
  DEMO_USER_ROW_LIST.splice(targetIndex, 1);
  return Promise.resolve();
}
