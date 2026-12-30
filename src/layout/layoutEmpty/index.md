# layoutEmpty 空容器布局

> AI 提示：`LAYOUT_EMPTY` 只用于业务路由分组的中间层占位，自身不渲染视图；需要实际展示的页面用 `LAYOUT_MAIN`，登录等无 layout 页直接挂页面组件。

## 何时使用

| 场景 | 是否使用 |
|------|---------|
| 路由分组中间层（自身无页面，仅挂 `children`） | ✅ |
| 需要实际渲染的页面 | ❌ 用 `layoutMain` |

## 组件描述

- 路径：`src/layout/layoutEmpty.vue`
- 路由常量：`LAYOUT_EMPTY`（`src/router/config.ts`）
- 用途：空容器布局，仅一个 `router-view`，无菜单、无顶栏、无 TabBar。
- 页面缓存：本层已不再包裹 keep-alive，缓存与滚动位置恢复统一由 `layoutMain/components/mainContent` 的 `keep-alive` 管理。业务路由挂载前会经 `src/router/utils/flattenRoutes.ts` 拍平，当前所有引用处均为带 `children` 的中间层，拍平后子页面直接挂到 `LAYOUT_MAIN` 下渲染，本组件实际不会渲染出视图。

## API

无 props、无 events。组件仅含 `router-view`；因路由在 `router.addRoute` 前经 `flattenRoutes` 拍平，本组件不会挂载、不产生实际渲染。
