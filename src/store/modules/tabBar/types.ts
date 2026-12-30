import type { PermitMenu } from '@/store/modules/app/types';

export interface tabItme extends PermitMenu{
  /** 固定标签：固定后不可被关闭，批量关闭（关闭其他/右侧）时自动跳过 */
  pinned?: boolean;
}

export interface TabBarState {
  tabBarList: tabItme[];

}
