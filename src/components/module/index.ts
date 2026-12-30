/**
 * 系统组件 barrel export
 * 使用处：import { DeptTreeSelect, PermissionConfigTree } from '@/components/module'
 */

// 是部门树选择器：单选/多选树形下拉选部门
export { default as DeptTreeSelect } from './select/deptTreeSelect/index.vue';
// 是权限配置树组件：菜单与按钮权限勾选、级联模式与半选反算
export { default as PermissionConfigTree } from './select/permissionConfigTree/index.vue';

// 类型导出
export * from './select/deptTreeSelect/types';
export * from './select/permissionConfigTree/types';
