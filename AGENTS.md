# AGENTS.md

本项目使用 `.agents/rules/` 目录管理 AI 编码规则。所有 AI 编码助手（Claude Code、Cursor、Codex 等）均通过本文件了解项目约定。

当前项目是 Vue 3 + TypeScript + Vite 的 PC 端后台管理模板，主要使用 Pinia、Vue Router、Arco Design Vue、本地 `src/components/common` 组件和 `wujie-vue3`。

## 规则索引

| 规则文件 | 说明 | 适用范围 |
|----------|------|----------|
| [Vue 规则](./.agents/rules/vue.md) | Vue 3 + TypeScript 开发规则（组件、响应式、组合式函数、路由、表单） | Vue / TS 文件 |
| [系统规则](./.agents/rules/system.md) | 项目概述、通用开发规则、目录结构、常用命令、API/Mock 约定 | 所有文件 |
| [组件规则](./.agents/rules/components.md) | 组件拆分原则、命名规范、Vue 3 示例 | 组件文件 |
| [组件清单](./.agents/rules/components-catalog.md) | **何时用什么组件**（场景速查 + 页面骨架 + 误用清单）；本地 ad 组件、布局与 `src/components` API | 页面/组件文件 |
| [样式规则](./.agents/rules/styling.md) | 通用样式组织、BEM 类名命名（camelCase）、嵌套规则、PC 后台布局 | 样式文件 |
| [UnoCSS 规则](./.agents/rules/unocss.md) | UnoCSS 引入配置、使用优先级与写法 | 引入 UnoCSS 的项目 |
| [格式规则](./.agents/rules/format.md) | 代码风格、命名约定（含配置常量全大写下划线）、ESLint 与类型检查 | 源文件 |
| [注释规则](./.agents/rules/comments.md) | 注释原则；配置常量命名见 format.md | 源文件 |
| [Git 规则](./.agents/rules/git.md) | 提交格式、分支命名、协作规范 | 所有文件 |
| [安全规则](./.agents/rules/security.md) | 密钥管理、XSS 防护、输入验证 | 所有文件 |

## 阅读顺序

0. **首次使用**：先读 `system.md`，了解项目基本约束
1. **写 Vue / TypeScript 代码前**：读 `vue.md`
2. **写具体模块前**：根据当前任务选择对应规则文件
 - 写组件 / 写页面 → `components.md` + `components-catalog.md`（组件选用与 API 以清单为准）
 - 写样式 → `styling.md`（组件内样式同样遵循此文件优先级）；项目引入 UnoCSS 时加读 `unocss.md`
 - 写 API / 工具函数 → `format.md`
 - 改权限 / 登录 / 请求 / 环境变量 → `security.md`
3. **涉及 Git 操作前**：先读 `git.md`，禁止自动提交

## 核心原则（速查）

- 沟通语言：中文
- 最小改动：不修改无关代码、不删注释、不升级依赖
- 代码胜文档：代码与文档冲突时以代码为准
- 不过度设计：写当前需求的最简代码
- 配置型常量（选项列表、列配置等）使用全大写下划线，如 `CONDITION_CHIP_LIST`
- 新代码使用 Vue 3 Composition API 和 `<script setup lang="ts" >`
- 新逻辑不使用 mixin，优先抽成组合式函数
- 不新增未明确要求的依赖、框架或 UI 组件库
