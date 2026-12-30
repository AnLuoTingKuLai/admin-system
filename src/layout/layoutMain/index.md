# layoutMain 主框架布局

> AI 提示：后台带菜单的业务页路由 `layout` 必须指向本组件。

## 何时使用

| 场景 | 是否使用 |
|------|---------|
| 后台管理页（左侧菜单 + 顶栏 + 内容区） | ✅ 路由 layout 配置 |

## 组件描述

- 路径：`src/layout/layoutMain/index.vue`
- 路由常量：`LAYOUT_MAIN`（`src/router/config.ts`）
- 用途：主框架布局，左侧完整菜单树（SiderMenu）+ 顶栏工具区（Header）+ TabBar + MainContent（router-view）。

## 子组件

| 子组件 | 路径 | 说明 |
|--------|------|------|
| SiderMenu | `layoutMain/components/siderMenu/` | 左侧菜单：展示一级及以下完整菜单树 |
| Header | `layoutMain/components/header/` | 顶栏（搜索/设置/用户；全屏与暗夜模式在设置抽屉中） |
| TabBar | `layoutMain/components/tabbar/` | 已打开路由 Tab 导航 |
| MainContent | `layoutMain/components/mainContent/` | 布局层 router-view 容器 |

## 与业务页组件的关系

- 本 layout 的 MainContent 是 **router-view 容器**（`layoutMain/components/mainContent`）
- 业务页内的 **MainContent**（`src/components/mainContent`）是页面白底内容区，两者不同，业务页仍需包 `<AdMainContent>`

## API

无 props、无 events，通过 `router-view` 渲染子路由页面。
