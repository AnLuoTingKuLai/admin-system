# AdMainContent 页面主内容容器

> AI 提示：`layoutMain` 路由下的所有业务页面，根节点必须是 `<AdMainContent>`，不要手写 padding/背景 div。

## 何时使用

| 场景 | 是否使用 |
|------|---------|
| 后台列表页、详情页、配置页的主体内容 | ✅ 必须 |
| 登录页等无 layout 的独立页面 | ❌ 不需要（无 layout 框架） |
| 弹窗、抽屉内部 | ❌ 不需要 |

## 组件描述

- 路径：`src/components/common/adMainContent/index.vue`
- 全局注册名：`AdMainContent`（模板中直接使用，无需 import）
- 用途：统一页面主体的白底滚动容器（圆角、撑满高度）；`#top` 为非滚动的固定区，默认插槽为下方可滚动主体，`#extra` 挂弹窗 / 抽屉。
- 注意：容器只给默认插槽白底；`#top` 内容裸放，背景、左右 padding 需调用方自行保证（如 `AdSearch` 传 `card` 即为白底卡片，`AdPageHeader` 自带间距）。

## 用法

### 普通页面

```vue
<AdMainContent>
  <AdPageHeader title="页面标题" />
  <!-- 其他页面内容 -->
</AdMainContent>
```

### 列表页（固定顶栏 + 表格滚动）

```vue
<AdMainContent>
  <template #top>
    <AdPageHeader title="页面标题" />
    <AdSearch ... />
  </template>

  <ad-table-list ... />

  <!-- 弹窗 / 抽屉放 #extra，避免进入主体滚动区 -->
  <template #extra>
    <SomeDrawer v-model:visible="visible" />
  </template>
</AdMainContent>
```

> 弹窗、抽屉（Arco Modal / Drawer）默认 teleport 到 body；约定挂在 `#extra`，与 `components-catalog` 页面骨架一致。

## API

| 类型 | 名称 | 描述 |
|------|------|------|
| 插槽 | default | 页面主体，白底、容器内可滚动 |
| 插槽 | top | 固定顶栏（标题、Tab、查询等），不进滚动区；内容需自备背景与间距 |
| 插槽 | extra | 弹窗 / 抽屉挂载点（不进滚动区） |

### Props

| 属性 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| noStyle | `boolean` | `false` | 是否去除 body 区域的默认样式（无内边距、无圆角、背景透明），用于多卡片看板等自定义场景 |
| unstyled | `boolean` | `false` | `noStyle` 的别名属性（等同于 `noStyle`） |
| bodyClass | `string` | `''` | 自定义 body 容器类名 |

### Events

无 events。
