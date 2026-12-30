import type { App } from 'vue';
import {
  AdTag,
  AdHighlightText,
  AdRangePicker,
  AdMainContent,
  AdDrawer,
  AdDetail,
  AdSearch,
  AdTitle,
  AdPageHeader,
  AdSelect,
  AdTableList,
  AdTab,
  AdMenuBreadcrumb
} from './common';

// 仅注册页面基础组件和轻量展示组件；业务弹窗、选择器、接口型组件请在使用处局部引入。
const components = [
  { name: 'AdTag', component: AdTag },
  { name: 'AdHighlightText', component: AdHighlightText },
  { name: 'AdRangePicker', component: AdRangePicker },
  { name: 'AdMainContent', component: AdMainContent },
  { name: 'AdDrawer', component: AdDrawer },
  { name: 'AdDetail', component: AdDetail },
  { name: 'AdSearch', component: AdSearch },
  { name: 'AdTitle', component: AdTitle },
  { name: 'AdPageHeader', component: AdPageHeader },
  { name: 'AdSelect', component: AdSelect },
  { name: 'AdTableList', component: AdTableList },
  { name: 'AdTab', component: AdTab },
  { name: 'AdMenuBreadcrumb', component: AdMenuBreadcrumb }
];

export default {
  install (app: App) {
    components.forEach(({ name, component }) => {
      app.component(name, component);
    });
  }
};
