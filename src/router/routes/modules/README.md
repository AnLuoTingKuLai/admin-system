# 业务路由模块

本目录只放登录后的菜单路由。`src/router/index.ts` 通过 `import.meta.glob('./routes/modules/*.ts', { eager: true })` 自动收录本目录下的 `.ts` 文件，新增或删除模块后不用改 `router/index.ts`。

壳层路由（登录、欢迎页、错误页、无界页）写在 `src/router/routes/default/default.ts`。业务菜单和组件演示页写在本目录，登录后由 `appRoutes` 生成菜单。

## 写之前先读

1. `src/router/index.ts`：模块如何被收集、排序、注册
2. `src/router/config.ts`：`LAYOUT_MAIN`、`LAYOUT_EMPTY`、`LAYOUT_WUJIE`
3. `src/router/types/index.ts`：`AppRouteRecordRaw` 与 `meta` 字段
4. `src/router/routes/default/default.ts`：壳层路由写法
5. `.agents/rules/format.md`：路由 `path` / `name` 使用小驼峰
6. 占位页任务优先走 `.agents/skills/ad-add-page/SKILL.md`

## 目录与文件

- 一个一级菜单对应一个文件，文件名用该一级路由的 `name`，例如 `resourceSettings.ts`
- 只放当前目录下的 `.ts`，不要建子目录；`*.md` 不会被 glob 收录
- 文件默认导出 `AppRouteRecordRaw[]`
- 导出对象上如果带 `filterRouter: true`，该模块会被跳过，正常业务模块不要加这个标记

## 命名

- 目录、路由 `path`、路由 `name` 一律 camelCase，禁止 kebab-case（`cinema-list` 应写成 `cinemaList`）
- 同一节点的 `path` 与 `name` 保持同段同值；一级 `path` 带前导 `/`
- 页面目录与路由层级对齐：`src/views/{一级}/{二级}/{叶子}/index.vue`
- Vue Router 禁止嵌套路由与祖先同名。叶子和上级分组中文名相同时，叶子 `name` / `path` / 目录加 `List` 后缀，`meta.title` 仍用中文菜单名
- 叶子页 `defineOptions({ name })` 使用路由 `name` 的 PascalCase，例如 `userManagement` 对应 `UserManagement`

## 层级约定

常见三级结构：

| 层级 | 角色 | component |
|------|------|-----------|
| 一级 | 模块根，出现在顶部菜单 | `LAYOUT_MAIN` |
| 二级 | 目录，出现在侧栏分组 | `LAYOUT_EMPTY`，不写叶子页面 |
| 三级 | 叶子页 | `() => import('@/views/.../index.vue')` |

- 叶子路由使用懒加载
- 叶子页通常加 `meta.keepAlive: true`
- 只有目录节点时不要创建对应的 `index.vue`
- 一级排序写在 `meta.order`，数值越小越靠前

## meta 字段

| 字段 | 作用 |
|------|------|
| `title` | 菜单与面包屑中文名 |
| `icon` | iconfont 类名，形如 `icon-caidan_yonghuguanli` |
| `order` | 一级菜单排序 |
| `keepAlive` | 页面缓存 |
| `hideInMenu` | 为 true 时自身及全部子级不进菜单、不注册动态路由 |
| `requiresAuth` | 为 false 时跳过权限校验；当前菜单由本地路由生成，一般不用改 |
| `public` | 为 true 时无需登录。壳层公开页放 `default.ts`，不要放本目录 |

图标从 `src/assets/iconfont/iconfont.json` 的 `glyphs` 匹配：用中文菜单名对 `name`（常见 `菜单-xxx` 或 `菜单_xxx`），命中后写 `meta.icon = 'icon-' + font_class`。未命中时不要编造 `font_class`。

## 新建模块模板

```ts
import type { AppRouteRecordRaw } from '@/router/types';
import { LAYOUT_EMPTY, LAYOUT_MAIN } from '@/router/config';

const FINANCE_CENTER_ROUTER: AppRouteRecordRaw[] = [
  {
    path: '/financeCenter',
    name: 'financeCenter',
    component: LAYOUT_MAIN,
    meta: {
      title: '财务中心',
      order: 10,
      icon: 'icon-caidan_caiwuzhongxin'
    },
    children: [
      {
        path: 'fundManagement',
        name: 'fundManagement',
        component: LAYOUT_EMPTY,
        meta: {
          title: '资金管理',
          icon: 'icon-caidan_zijinguanli'
        },
        children: [
          {
            path: 'customerFundPool',
            name: 'customerFundPool',
            meta: {
              title: '客户资金池',
              icon: 'icon-caidan_kehuzijinchi',
              keepAlive: true
            },
            component: () => import('@/views/financeCenter/fundManagement/customerFundPool/index.vue')
          }
        ]
      }
    ]
  }
];

export default FINANCE_CENTER_ROUTER;
```

模板里的 icon 只是写法示例。落盘前必须按 iconfont 实际匹配结果填写，匹配不到就省略 `icon`。

## 追加到已有模块

- 已有一级菜单时，在对应 `.ts` 的 `children` 里追加，不要再建同义一级文件
- 复用已有节点的 `name`，只补缺失子级
- 不要改无关叶子页的 `component` 路径

## 当前权限与菜单

当前没有菜单接口。登录后由 `appRoutes` 生成本地菜单，本目录里写出的路由会直接出现在侧栏。

`.agents/skills/ad-add-page/SKILL.md` 里提到的 `ROUTE_PERMISSION_WHITELIST` 和 `src/router/doc/menuPermission.md` 当前仓库中不存在，不要按旧路径去改。

## 不要做的事

- 不要改 `src/router/index.ts` 来手动注册本目录模块
- 不要把登录、欢迎页、404/403 写进本目录
- 不要把 History 模式换掉，项目固定使用 hash 路由
- 不要为了挂菜单去改 layout 或守卫，除非任务明确要求

## 自检

1. 新文件已被 glob 收录，导出的是数组
2. `path` / `name` 为 camelCase，叶子与祖先不同名
3. 叶子 `component` 指向真实存在的 `index.vue`
4. 登录后能在菜单看到新节点，并能打开对应页面
