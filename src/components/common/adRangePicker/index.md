# AdRangePicker 范围日期选择器

## 何时使用

| 场景 | 是否使用 |
|------|---------|
| 查询筛选区需要开始 / 结束日期范围 | 使用 |
| 需要默认快捷项：今天 / 昨天 / 近 7 天 / 近 30 天 / 本月 / 上月 | 使用 |
| 单日期选择 | 不使用，直接用 `a-date-picker` |

## 组件描述

- 路径：`src/components/common/adRangePicker/index.vue`
- 全局注册名：`AdRangePicker`
- 基于 Arco Design Vue 的 `a-range-picker` 二次封装。
- 默认内置 `allow-clear`、左侧快捷项。
- 其他属性、事件继续透传给 `a-range-picker`，例如 `format`、`showTime`、`placeholder`、`style`。

## 默认快捷项

| 文案 | 值 |
|------|----|
| 今天 | 今天 `00:00:00` 至今天 `23:59:59` |
| 昨天 | 昨天 `00:00:00` 至昨天 `23:59:59` |
| 近 7 天 | 6 天前 `00:00:00` 至今天 `23:59:59` |
| 近 30 天 | 29 天前 `00:00:00` 至今天 `23:59:59` |
| 本月 | 本月 1 日 `00:00:00` 至本月最后一天 `23:59:59` |
| 上月 | 上月 1 日 `00:00:00` 至上月最后一天 `23:59:59` |

## 用法

```vue
<AdRangePicker
  v-model="rangeValue"
  format="YYYY-MM-DD"
/>
```
