# AdHighlightText

## 何时使用

表格、树表、详情字段中需要按查询关键词高亮命中文本时使用。

## 组件描述

封装统一的关键词高亮样式。空文本显示 `—`，空关键词时只展示原文。

## 用法

```vue
<AdHighlightText
  :text="row.name"
  :keyword="queryForm.keyword"
/>
```

## API

| 字段 | 类型 | 说明 | 默认值 |
|------|------|------|--------|
| text | `string \| number \| null` | 原始文本 | `undefined` |
| keyword | `string \| number \| null` | 高亮关键词 | `undefined` |
