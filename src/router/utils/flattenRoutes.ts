import type { AppRouteRecordRaw } from '@/router/types';

/**
 * 规范化拼接父子路径，避免多余或遗漏的斜杠
 */
function resolvePath (parentPath: string, childPath: string): string {
  if (childPath.startsWith('/')) return childPath;
  const normalizedParent = parentPath.replace(/\/+$/, '');
  const normalizedChild = childPath.replace(/^\/+/, '');
  return `${normalizedParent}/${normalizedChild}`;
}

/**
 * 将多级嵌套业务路由拍平为两级（顶级为 LAYOUT 容器，子级为扁平的业务页面）
 * 保留原始各级完整的 path 拼接、name、meta 及其他配置
 */
export function flattenRoutes (routes: AppRouteRecordRaw[]): AppRouteRecordRaw[] {
  const result: AppRouteRecordRaw[] = [];

  routes.forEach((route) => {
    // 若当前是一级布局容器且含有子节点
    if (route.children && route.children.length > 0) {
      const flatLeaves: AppRouteRecordRaw[] = [];

      const extractLeafNodes = (children: AppRouteRecordRaw[], parentPath: string) => {
        children.forEach((child) => {
          const fullPath = resolvePath(parentPath, child.path);

          // 仍有子节点（如 LAYOUT_EMPTY 中间层），继续向下拍平
          if (child.children && child.children.length > 0) {
            extractLeafNodes(child.children, fullPath);
          } else {
            // 叶子业务页面：保留所有属性并赋予完整拼接路径
            flatLeaves.push({
              ...child,
              path: fullPath
            });
          }
        });
      };

      extractLeafNodes(route.children, route.path);

      result.push({
        ...route,
        children: flatLeaves
      });
    } else {
      result.push(route);
    }
  });

  return result;
}
