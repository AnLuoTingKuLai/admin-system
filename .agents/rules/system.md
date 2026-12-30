---
description: "项目概述、通用开发规则与常用命令"
globs: **/*
alwaysApply: true
---

# 通用规则与项目描述

## 项目定位

- 本项目是基于 Vue 3、TypeScript 和 Vite 的 PC 端后台管理模板。
- 新代码使用 Vue 3 Composition API（优先 `<script setup>`）、Pinia、Vue Router。
- UI 优先使用 Arco Design Vue 和本地 `src/components/common` 组件，不随意引入新的 UI 依赖。
- 项目包含微前端能力，涉及子应用集成时优先参考 `wujie-vue3` 的现有用法。

## 工作方式

- 沟通使用简体中文。
- 先读当前文件和相关调用点，再修改代码。
- 保持最小改动，不做无关重构，不升级依赖。
- 代码与文档冲突时，以代码和实际配置为准。
- 发现范围外问题时只说明风险，不擅自扩大修改范围。

## 目录结构

```text
src/
├── api/                  # Axios 封装、拦截器、接口模块、接口类型
├── assets/               # 图片、字体、全局样式
├── components/           # 公共组件
├── constants/            # 常量、映射工厂
├── directive/            # 全局指令
├── hooks/                # 组合式函数
├── layout/               # 后台布局
├── mock/                 # Mock 数据
├── router/               # 路由、守卫、路由类型
├── store/                # Pinia 状态模块
├── types/                # 跨模块共享类型
├── utils/                # 通用工具函数
└── views/                # 页面
```

## 运行环境

- Node.js 版本要求：`^20.19.0 || >=22.12.0`；Yarn 版本要求：`>=1.22.10`。
- 依赖管理以 `yarn.lock` 为准，不要擅自切换 npm、pnpm 或更新锁文件策略。

## 常用命令

- 本地开发：`yarn dev`
- 生产构建：`yarn build`
- 测试环境构建：`yarn build:test`
- 类型检查：`yarn type-check`
- 代码检查：`yarn lint`

## 修改原则

- 修改公共接口、路由、状态、请求封装、权限逻辑前，必须先检查引用。
- 不新增未明确要求的功能、兜底逻辑或第三方依赖；错误应在靠近源头的位置暴露。
- 不为了“更优雅”引入额外抽象，除非能明确减少重复或降低复杂度。
- 禁止嵌套三元表达式（如 `const a = b ? c : d ? e : f`）；单层三元允许，多分支改用 `if/else`、映射对象或提取为函数/计算属性。
- 配置型常量（选项列表、列配置、静态映射等）使用全大写下划线命名，详见 `format.md`。
- 新增或修改样式时必须兼容暗夜模式。项目通过 `body[arco-theme='dark']` 切换整套 Arco CSS 变量（见 `src/utils/colorMode.ts`）：颜色一律使用语义化 CSS 变量（如 `var(--color-text-1)`、`var(--color-bg-2)`、`var(--color-border)`），禁止写死颜色值；确需自定义颜色时，在 `body[arco-theme='dark']` 选择器下提供对应的暗夜配色。
- 不自动提交 Git；用户明确要求提交时再提交，详见 `git.md`。
- 密钥与环境变量规范见 `security.md`。

## 验证原则

- 代码变更的 lint 节奏见 `format.md`「ESLint 执行」：**开发中用 `ReadLints`，交付前最多 1 次终端 lint，优先 `yarn lint:files` 限定改动路径**；无必要时禁止全量 `yarn lint`。
- 涉及类型、路由、状态、构建配置时，交付前额外执行 1 次 `yarn type-check`。
- 配置文件和构建脚本变更后，至少执行对应构建或类型检查命令。
- 只改 Markdown 规则文件时，做路径和 UTF-8 内容检查即可。

## API 模块与 Mock 约定

- **API 文件分离**：API 请求逻辑应放置在 `src/api/modules/*.ts` 中。
- **类型定义分离**：所有后端接口入参/出参的 TS 类型声明必须统一放置在 `src/api/types/*Api.ts`，不要与模块代码混写；仅属于某个视图模块使用的组件类型（如表单结构等）才放在 `src/views/.../types.ts` 中。
- **Mock 文件归属**：Mock 假数据应统一存放在 `src/mock/modules/` 目录下，由全局 Mock 机制进行拦截。**禁止**在 `src/api/` 目录或对应视图文件夹中直接编写和按需导入 Mock 逻辑。
- **无需处理 Code/Msg 包装**：全局 Axios 拦截器 (`src/api/interceptor.ts`) 已经统一处理了 `{ code, msg, data }` 的外层包装。接口成功时会直接剥离并返回内部的 `data` 数据，失败时自动拦截并抛出错误（`Promise.reject`）。因此：
  - API 类型定义和 Mock 函数返回值中**禁止**包含 `code` 和 `msg` 结构，直接声明和返回实际的数据。
  - Vue 视图层调用接口时，**禁止**写 `if (res.code === 200)` 等判断，直接使用 `try...catch` 结构，`await` 无抛错即代表成功。
  - 若某个接口需要页面自行处理失败（例如展示不同的交互或读取服务端完整响应），可在请求配置中传入 `manualError: true`。此时拦截器不会弹出全局错误提示，而是 `reject(new ApiError(res))`；页面 `catch` 后可通过 `error.raw` 拿到服务端返回的完整对象（含 `code`、`msg`、`data` 等）。未标记的请求保持原有行为不变。
