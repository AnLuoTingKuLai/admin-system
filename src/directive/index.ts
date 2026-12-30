import type { App } from 'vue';
import { copyDirective } from './copy';
import { amountDirective } from './amount';

/**
 * 注册全局自定义指令
 */
export function setupDirectives (app: App) {
  app.directive('amount', amountDirective);
  app.directive('copy', copyDirective);
}

export { amountDirective, copyDirective };

export default {
  install (app: App) {
    setupDirectives(app);
  }
};
