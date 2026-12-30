---
description: "格式与 ESLint 规范，代码风格以 eslint.config.js 为准"
globs: **/*.vue, **/*.ts, **/*.js, **/*.json
alwaysApply: false
---

# 格式与代码规范

## 总原则

- 代码格式以 `eslint.config.js` 为准；**开发过程中不跑终端 lint**，同一批代码全部改完后**最多执行 1 次**终端 lint。
- 当前项目使用 `plugin:vue/vue3-recommended`、`@typescript-eslint/recommended` 和 `standard`。
- 不手动绕过 ESLint 规则；确实需要例外时，先说明原因，再做最小范围禁用。

## ESLint 执行

配置文件：`eslint.config.js`。所有 lint 脚本均带 `--fix --cache`（缓存文件 `.eslintcache` 已 gitignore）。

### 何时执行（AI 必遵）

| 场景 | 做法 |
|------|------|
| 纯问答、读代码、CodeGraph 探索 | **不跑** lint |
| 开发中（边改边查） | 仅用 IDE 诊断（`ReadLints`）查看**本次已编辑文件** |
| 一批代码改动全部完成后（交付前） | **最多 1 次**终端 lint，优先 `yarn lint:files <路径…>` |
| 改动跨很多目录 / 用户明确要求全量 / CI 前 | `yarn lint`（全量 `src`） |
| 涉及类型、路由、状态、构建配置 | 交付前额外执行 1 次 `yarn type-check` |

### 命令选择

```bash
# 推荐：只 lint 本次改动的文件或目录（快）
yarn lint:files src/views/foo/index.vue src/api/modules/bar.ts
yarn lint:files "src/views/foo/**/*.{vue,ts}"

# 全量：仅上述「全量」场景使用（约 10s+）
yarn lint
```

### 禁止

- 禁止每改一处、每保存一次就跑终端 lint。
- 禁止同一任务内多次执行 `yarn lint`（全量）。
- 禁止在已有 `ReadLints` 结果且无新改动时重复 lint 同一文件。

### 其他

- 不用注释大面积关闭 ESLint；单行例外必须说明原因，并限制在最小范围。
- 如果 lint 自动修复了无关文件，交付时要说明，不要假装没有发生。

## 缩进与符号

- JavaScript、TypeScript 和 Vue 模板统一使用 2 个空格缩进。
- 语句结尾使用分号（遵循 standard 配置；禁止连续多余分号，如 `;;`）。
- 字符串默认使用单引号。
- 禁止嵌套三目表达式（如 `const a = b ? c : d ? e : f`）；单层三目允许，多分支改用 `if/else`、映射对象或提取为函数/计算属性。

## 命名

- 变量、函数、对象属性使用驼峰命名。
- 组件名不强制多单词，但应保持语义清晰。
- 导出符号、文件名和目录名尽量贴合业务含义，不使用含糊缩写。
- 命名简洁明了、通俗易懂，禁止长命名（除非特殊需要），避免复杂的命名规则。
- 承载业务含义的命名禁止单单词（如 `list` 应写为 `cinemaList`、`data` 应写为 `movieData`）；纯工具类命名不受限。
- 路由 `path` 各级片段使用小驼峰（camelCase），与路由 `name` 保持一致风格；禁止使用 kebab-case（如 `cinema-list` 应写为 `cinemaList`）。

### 配置常量（全大写下划线）

模块内**不会重新赋值**的配置型数据，使用 **SCREAMING_SNAKE_CASE**（全大写 + 下划线）：

- 选项列表（如操作符、逻辑符、下拉项）
- 表格列配置、按钮配置、条件 chips 等用于 `v-for` 的静态数组
- 映射表、枚举式常量对象（键名同样全大写下划线）

命名示例：`conditionChipList` → `CONDITION_CHIP_LIST`，`previewColumns` → `PREVIEW_COLUMNS`。

```ts
const CONDITION_CHIP_LIST = [
  { key: 'keyword', label: '关键词' },
] as const;

const PREVIEW_COLUMNS = [
  { title: '影院名称', dataIndex: 'name' },
];

const previewList = ref<CinemaRow[]>([]);
```

**不适用全大写：**

- 普通变量、`ref` / `reactive` 包裹的运行时状态（即使初始值来自上方常量）
- 从 mock、API 或外部模块导入的命名保持其导出命名（如 `investorOptions`）
- TypeScript `enum` 成员按语言惯例（PascalCase 或项目既有风格）

## TypeScript

- 禁止未使用变量。
- `any` 只允许在无法精确建模或第三方类型缺失时使用，且会触发警告。
- 公共函数、组合式函数、接口返回值应保持类型清晰。
- 模块内类型默认放同级 `types.ts`；可复用逻辑（工具函数、组合式函数、配置常量等）放 `index.ts`。
- Vue 组件 `props` 的 TS 类型必须在当前 `.vue` 文件内就近定义，不抽离到 `types.ts` / `index.ts`，避免 `withDefaults(defineProps<T>())` 默认值失效。
- 类型仅单文件内使用时，可就近定义；跨文件或跨组件复用时提取到 `types.ts`。

## Vue

- Vue 文件使用 `vue-eslint-parser` 解析，模板规则以 Vue 3 推荐规则为基础。
- 允许带参数的 `v-model`。
- 单行和多行元素内容不强制换行，但要保持可读。
- 不强制自闭合标签，按当前文件风格处理。

### Props 与事件

- `props` 使用 `defineProps` + 泛型声明类型，如 `defineProps<{ ... }>()`；有默认值时用 `withDefaults`，默认值内联字面量。
- `defineProps` 的 TS 类型必须在当前 `.vue` 文件内定义，不从其他文件 `import type`，尤其是 `withDefaults(defineProps<T>())` 场景。
- `emit` 必须显式声明事件名和参数类型，如 `defineEmits<{ event: [payload] }>()`。
- 不直接修改 `props`，需要本地状态时复制为内部响应式数据。
- 双向绑定优先用 `v-model` 约定。

### 表单校验规则（Form Rules）

- 表单校验规则（`rules`）必须定义在 `<script>` 中，写在 `a-form` 组件上方。
- 可复用的**纯格式类**校验规则统一放在 `src/utils/validateRule.ts`，命名规则：`validate + [字段名] + Rule`（如 `validateEmailRule`、`validateUsernameRule`）。仅限不含业务逻辑的通用格式校验（邮箱、手机号、URL、code 格式等），业务相关校验（如姓名长度、角色名等）留在组件内定义。
- `validateRule.ts` 中的函数直接作为 `validator` 使用，无需额外包装。
- 校验规则对象必须命名为 `formRules`，定义在组件 `<script>` 中，模板中通过 `:rules` 绑定。仅当 `formRules` 已被占用时，可使用其他名称。

### constants 映射优先复用原字段

- 从 `src/constants/index.ts` 导出的映射列表，优先直接使用原始字段 `key` 和 `name`，不要仅为改名而新增 `value` / `label` 转换层或同名别名。
- Arco 组件支持字段映射时，优先使用 `fieldNames` 直接绑定原始选项，例如 `fieldNames: { label: 'name', value: 'key' }`。
- 只有在以下情况才允许适配字段：组件不支持 `fieldNames`、查询模型要求不同类型（如数字 key 必须转字符串）、需要增加 `disabled` / `desc` 等业务字段，或展示文案与 constants 原文不同。
- 适配应尽量靠近实际使用位置，避免在 `src/constants/index.ts` 或业务 `index.ts` 中维护无意义的中间选项常量。

```vue
<!-- ✅ 直接复用 constants 的 key / name -->
<a-select
  :options="CHANNEL_ACCESS_TYPE_MAP_LIST"
  :field-names="{ label: 'name', value: 'key' }"
/>

<!-- ✅ 组件不支持字段映射时，才在使用处适配 -->
<a-select :options="STATUS_MAP_LIST.map(item => ({ label: item.name, value: String(item.key) }))" />
```

### `types.ts`、`index.ts` 与 `index.vue` 分工

- **`types.ts`**：存放可跨文件复用的 TS 类型定义（如 `XxxEmits`、接口与类型别名）；禁止存放 Vue 组件 Props 类型。
- **`index.ts`**：存放可复用的业务逻辑（工具函数、组合式函数、配置常量等）；从 `types.ts` `import type` 引用类型。
- **`index.vue`**：组件视图逻辑与模板；Props 类型在当前文件内定义，其他复用类型可从 `types.ts` `import type` 引入，Props 默认值在 `withDefaults` 里内联。

## 数字展示格式化

- **唯一算法入口是 `formatNumber`**（`src/utils/format.ts`，经 `@/utils` 导出）：支持正常 / 千分位 / 单位转化（w/亿）三种模式，金额（`type: 'money'`）、数量（`type: 'count'`）、百分比（`type: 'percent'`）预设，及 `prefix` / `suffix` / `emptyText` / `precision` / `trimTrailingZeros` / `integerOnly` 选项。禁止手写 `toLocaleString` / `toFixed` 拼接金额或千分位正则。
- **禁止任何形式的二次包装**：不得新增 `formatMoney` / `formatAmount` / `formatPrice` 等别名函数或模块级平行命名；各模块只允许持有**配置常量**（如 `BILL_MONEY_OPTIONS = { type: 'money', prefix: '' } as const`）并直接调用 `formatNumber(x, XXX_OPTIONS)`。旧函数（`formatAmount` / `formatMoney` / `formatCompactNumber` / `formatMetricDisplayValue`）已删除，禁止恢复或重新引入。
- **固定契约场景（财务对账、订单金额、票价等）**：在模块内定义配置常量 + 直接调 `formatNumber`，保持千分位两位小数等强契约。
- `v-amount` 指令、`AdDetail` 内部千分位逻辑由公共层统一维护，业务页面直接使用，不要绕过或复制实现。

## 导入

- 项目配置了 `unplugin-auto-import`，完整列表见 `src/types/auto-imports.d.ts`，这些无需手动导入。
- **导入书写规范**:
  - 顺序:  ts 类型定义 → 第三方库 → `@/` 别名 -> 相对路径 `./`。
  - 排序: 每组内**按导入完整语句长度（从import 开始到分号结束）排序（短 → 长）**。
  - 清理: 立即删除未使用的导入。

## 全局对象

- 如需访问浏览器能力，优先使用标准 Web API，并通过 TypeScript 类型表达清楚。
- 不要把业务数据挂到 `window` 上绕过模块边界或类型检查。
