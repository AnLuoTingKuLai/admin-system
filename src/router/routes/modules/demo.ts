/**
 * 组件演示路由：一级菜单「组件演示」，二级为各组件演示子页。
 */
import type { AppRouteRecordRaw } from '@/router/types';
import { LAYOUT_MAIN } from '@/router/config';

const DEMO_ROUTER: AppRouteRecordRaw[] = [
  {
    path: '/demo',
    name: 'demo',
    component: LAYOUT_MAIN,
    redirect: { name: 'iconfontDemo' },
    meta: {
      title: '组件演示',
      order: 999
    },
    children: [
      {
        path: 'iconfontDemo',
        name: 'iconfontDemo',
        meta: {
          title: 'Iconfont 图标库',
          keepAlive: true
        },
        component: () => import('@/views/demo/components/iconfontDemo/index.vue')
      },
      {
        path: 'fileUploadDemo',
        name: 'fileUploadDemo',
        meta: {
          title: 'FileUpload 通用文件上传',
          keepAlive: true
        },
        component: () => import('@/views/demo/components/fileUploadDemo/index.vue')
      },
      {
        path: 'adFileListDemo',
        name: 'adFileListDemo',
        meta: {
          title: 'AdFileList 链接文件展示',
          keepAlive: true
        },
        component: () => import('@/views/demo/components/adFileListDemo/index.vue')
      },
      {
        path: 'adSearchDemo',
        name: 'adSearchDemo',
        meta: {
          title: 'AdSearch 查询筛选区',
          keepAlive: true
        },
        component: () => import('@/views/demo/components/adSearchDemo/index.vue')
      },
      {
        path: 'adDrawerDemo',
        name: 'adDrawerDemo',
        meta: {
          title: 'AdDrawer 抽屉组件',
          keepAlive: true
        },
        component: () => import('@/views/demo/components/adDrawerDemo/index.vue')
      },
      {
        path: 'adDetailDemo',
        name: 'adDetailDemo',
        meta: {
          title: 'AdDetail 详情组件',
          keepAlive: true
        },
        component: () => import('@/views/demo/components/adDetailDemo/index.vue')
      },
      {
        path: 'adTableListDemo',
        name: 'adTableListDemo',
        meta: {
          title: 'AdTableList 表头提示',
          keepAlive: true
        },
        component: () => import('@/views/demo/components/adTableListDemo/index.vue')
      }
    ]
  }
];

export default DEMO_ROUTER;
