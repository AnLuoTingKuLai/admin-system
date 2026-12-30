# AdMenuBreadcrumb 菜单面包屑

> AI 提示：面包屑已在 `layoutMain/components/header` 中全局渲染，**业务页面内不要重复添加**。

## 何时使用

| 场景 | 是否使用 |
|------|---------|
| `layoutMain` 顶栏展示当前菜单路径 | ✅ 已在 header 内置，无需页面处理 |

## 组件描述

- 路径：`src/components/common/adMenuBreadcrumb/index.vue`
- 使用方式：仅在 layout header 中局部引入 `@/components/common/adMenuBreadcrumb/index.vue`
- 挂载位置：`src/layout/layoutMain/components/header/index.vue`
- 用途：根据当前路由 `name`（与菜单 `code` 一一对应）在 `appStore.permitMenuList` 菜单树中定位完整层级链路并展示面包屑；页面不在菜单中（如详情页）时回退用路由 `meta.title` 链路兜底。

## 用法

仅在 layout header 中使用，业务页面无需引用：

```vue
<AdMenuBreadcrumb />
```

## API

无 props、无 events、无插槽。
