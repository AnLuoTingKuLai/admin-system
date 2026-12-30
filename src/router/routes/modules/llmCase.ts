/**
 * 练习案例路由：翻译、文本解析、订单查询。
 */
import type { AppRouteRecordRaw } from '@/router/types';
import { LAYOUT_MAIN } from '@/router/config';

const LLM_CASE_ROUTER: AppRouteRecordRaw[] = [
  {
    path: '/llmCase',
    name: 'llmCase',
    component: LAYOUT_MAIN,
    meta: {
      title: '练习案例',
      order: 10
    },
    children: [
      {
        path: 'textTranslation',
        name: 'textTranslation',
        meta: {
          title: '翻译',
          keepAlive: true
        },
        component: () => import('@/views/llmCase/textTranslation/index.vue')
      },
      {
        path: 'textParse',
        name: 'textParse',
        meta: {
          title: '文本解析',
          keepAlive: true
        },
        component: () => import('@/views/llmCase/textParse/index.vue')
      },
      {
        path: 'orderQuery',
        name: 'orderQuery',
        meta: {
          title: '订单查询',
          keepAlive: true
        },
        component: () => import('@/views/llmCase/orderQuery/index.vue')
      }
    ]
  }
];

export default LLM_CASE_ROUTER;
