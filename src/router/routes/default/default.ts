import type { AppRouteRecordRaw } from '@/router/types';
import { LAYOUT_WUJIE, LAYOUT_MAIN } from '@/router/config';

const ERROR_ROUTES: AppRouteRecordRaw[] = [
  {
    path: '/',
    name: 'Root',
    meta: {
      order: 999
    },
    redirect: {
      name: 'login'
    } // 根路径跳转到 login
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/login/index.vue')
  },
  {
    path: '/welcome',
    component: LAYOUT_MAIN,
    meta: {
      title: '',
      order: 0
    },
    children: [
      {
        path: '',
        name: 'welcome',
        component: () => import('@/views/welcome/index.vue'),
        meta: {
          title: '欢迎'
        }
      }
    ]
  },
  {
    path: '/error',
    name: 'errorPage',
    component: LAYOUT_MAIN,
    children: [
      {
        path: '404',
        name: 'errorPage404',
        component: () => import('@/views/error/404.vue')
      },
      {
        path: '403',
        name: 'errorPage403',
        component: () => import('@/views/error/403.vue')
      }

    ]
  },
  // 捕获所有未知路由并重定向到 404
  // {
  //   path: '/:pathMatch(.*)*',
  //   redirect: '/error/404'
  // },
  {

    path: '/wujiePage',
    name: 'wujiePage',
    component: LAYOUT_WUJIE,
    children: []
  }
];

export default ERROR_ROUTES;
