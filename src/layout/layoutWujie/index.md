# layoutWujie 微前端容器布局

> AI 提示：无界（wujie-vue3）子应用路由专用 layout。

## 何时使用

| 场景 | 是否使用 |
|------|---------|
| 通过 wujie 嵌入的子应用页面 | ✅ |
| 本项目原生后台页 | ❌ 用 `layoutMain` |
| 登录等无框架页 | ❌ 直接挂页面组件（`routes/default`），不配 layout |

## 组件描述

- 路径：`src/layout/layoutWujie.vue`
- 路由常量：`LAYOUT_WUJIE`（`src/router/config.ts`）
- 用途：无界微前端容器，通过 `router-view` 挂载子应用。

## API

无 props、无 events，通过 `router-view` 渲染子路由页面。
