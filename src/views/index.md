# 路由中文名总览

## AI 提示词（可复用）

```text
请扫描 `src/router/routes/default/*.ts` 与 `src/router/routes/modules/*.ts`，生成"路由名 + 中文名"的树目录。

强制规则：
1. 只输出两个字段：`name` 和 `中文名`，格式为：`` `路由名`（中文名：`中文名`） ``。
2. 严禁输出路径（如 `/xxx`）、组件路径、redirect、icon、permission、排序号等其他信息。
3. 父子层级严格按路由 children 关系输出，顺序与路由声明顺序一致。
4. 输出必须使用树形符号（`├──`、`└──`、`│`）并放在 ```text 代码块中。
5. 若某路由没有中文名，统一写：`未配置中文名`。
6. 不要额外解释、不要加总结，只输出最终树目录。

请按以下结构输出：

# 路由中文名总览

> 统计范围：`src/router/routes/default/*.ts`、`src/router/routes/modules/*.ts`

## 全量路由

- `Root`（中文名：`未配置中文名`）
- `login`（中文名：`未配置中文名`）
- ...
```

> 统计范围：`src/router/routes/default/*.ts`、`src/router/routes/modules/*.ts`

## 全量路由

- `Root`（中文名：`未配置中文名`）
- `login`（中文名：`未配置中文名`）
- `welcome`（中文名：`未配置中文名`）
  - `welcome`（中文名：`欢迎`）
- `demo`（中文名：`组件演示`）
  - `iconfontDemo`（中文名：`Iconfont 图标库`）
  - `fileUploadDemo`（中文名：`FileUpload 通用文件上传`）
  - `adFileListDemo`（中文名：`AdFileList 链接文件展示`）
  - `adSearchDemo`（中文名：`AdSearch 查询筛选区`）
  - `adDrawerDemo`（中文名：`AdDrawer 抽屉组件`）
  - `adDetailDemo`（中文名：`AdDetail 详情组件`）
  - `adTableListDemo`（中文名：`AdTableList 表头提示`）
- `llmCase`（中文名：`练习案例`）
  - `textTranslation`（中文名：`翻译`）
  - `textParse`（中文名：`文本解析`）
  - `orderQuery`（中文名：`订单查询`）
- `errorPage`（中文名：`未配置中文名`）
  - `errorPage404`（中文名：`未配置中文名`）
  - `errorPage403`（中文名：`未配置中文名`）
- `wujiePage`（中文名：`未配置中文名`）
