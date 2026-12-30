# AdDrawer 抽屉组件

支持叠加分层的抽屉组件：默认按 Arco 原生单抽屉渲染（带遮罩、从屏幕右缘滑出）；开启 `stackable` 后，页面内同时打开多个分层抽屉时按打开顺序依次叠加推出，层级不限。

## 功能特性

1. 默认宽度 800px
2. **叠加分层**（`stackable`，仅 `placement="right"`）：开启后再打开一个分层抽屉即自动成为「下一层」，从上一层左缘以 clip-path 展开，而非从屏幕右侧滑入；默认 `false` 为 Arco 原生单抽屉（带遮罩、宽度原样透传）
3. **层级不限**：分层抽屉依次叠加到上层左侧，层数不受限；每层宽度受自身左侧剩余空间钳制，层数过多时最左侧层级可被钳至 0
4. **第 2 层起不带遮罩**：上一层内容保持明亮可见（未显式传 `mask` 时的默认行为）；显式传 `:mask="true"` 可盖住上一层，回到遮罩模态
5. **点击面板外关闭当前层**（`outsideClosable`，默认开）：无遮罩叠加态下，点击上层抽屉/页面区域会走 `on-before-cancel` 流程关闭当前层（返回 false 可拦截，表单脏检查可防误关）；传 `:outside-closable="false"` 则恢复上下层同时可交互
6. **级联关闭**：关闭某一层时，其左侧所有更晚打开的抽屉同步关闭
7. **宽度钳制**：每层实际宽度 = min(期望宽度, 自身右侧剩余屏幕空间)，窗口缩放时自适应
8. **层级分隔线**：第 2 层起抽屉面板右缘带全高边线（header 到 footer）
9. **未保存二次确认**（`confirmOnDirty`）：传入脏状态（常配合 `useFormDirty` 的 `isDirty`），有未保存改动时关闭前自动弹统一确认框，确认后才关闭；自定义底部「取消」按钮可调用 `requestClose` 走同一拦截流程
10. 显式声明常用 props 并提供默认值，其余 Arco Drawer 的 props 和事件（`ok-text`、`cancel-text`、`ok-loading`、`on-before-ok`、`body-style`、`ok`、`cancel` 等）通过 `$attrs` 全量透传

## 分层规则

- 仅 `placement="right"`（默认）且开启 `stackable` 的抽屉参与分层；其余按 Arco 原生行为渲染，互不干扰
- 分层与组件声明位置无关：分层抽屉平级声明在页面任意位置，打开顺序即层级顺序
- 层级由模块级全局栈维护，跨页面组件也生效

## 使用场景

- 列表页「编辑」抽屉内再打开「添加/选择」抽屉（替代弹框套弹框）
- 详情查看 + 关联数据浏览
- 表单抽屉 + 二级选择器（影院、影投等）

## 分层用法（推荐）

```vue
<template>
  <a-button @click="editVisible = true">编辑影投</a-button>

  <!-- 第 1 层：正常打开（参与分层的抽屉都需开启 stackable） -->
  <AdDrawer v-model:visible="editVisible" title="编辑影投" :width="480" stackable>
    <a-form>...</a-form>
    <a-button @click="addVisible = true">打开「添加影院」</a-button>
  </AdDrawer>

  <!-- 第 2 层：平级声明即可，打开时自动叠到第 1 层左侧；宽度超出剩余空间时自动钳制 -->
  <AdDrawer
    v-model:visible="addVisible"
    title="添加影院"
    :width="1100"
    :on-before-ok="onBeforeOk"
  >
    <a-form>...</a-form>
  </AdDrawer>
</template>

<script setup>
import { ref } from 'vue';
const editVisible = ref(false);
const addVisible = ref(false);
// 校验等方法与弹框写法一致：返回 false 拦截关闭
const onBeforeOk = () => Boolean(form.cinemaName);
</script>
```

## 基础用法

footer 默认显示，未提供 `#footer` 插槽时渲染 Arco 默认的取消/确定按钮，可配合 `ok` / `cancel` / `on-before-ok` 做确认拦截（与 a-modal 同款交互）：

```vue
<template>
  <AdDrawer
    v-model:visible="visible"
    title="编辑信息"
    :ok-loading="saving"
    @ok="onSave"
  >
    <a-form>...</a-form>
  </AdDrawer>
</template>
```

## Props

以下为显式声明的 props；**其余 Arco Drawer props/事件经 `$attrs` 原样透传**。

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| visible | boolean | - | 是否可见（支持 v-model） |
| defaultVisible | boolean | false | 非受控时的默认显隐 |
| title | string | '' | 标题 |
| width | number \| string | 480 | 期望宽度；right 方向分层时会被钳制为不超过自身左侧剩余空间，建议传数字 |
| height | number \| string | - | 高度（placement 为 top/bottom 时生效） |
| placement | 'right' \| 'left' \| 'top' \| 'bottom' | 'right' | 弹出方向（仅 right 参与自动分层） |
| mask | boolean | 见说明 | 是否显示遮罩；未传时第 1 层显示、第 2 层起不显示，显式传入则以传入值为准 |
| maskClosable | boolean | true | 点击遮罩是否关闭 |
| escToClose | boolean | true | 按 Esc 是否关闭 |
| unmountOnClose | boolean | true | 关闭时是否卸载内容 |
| footer | boolean | true | 是否显示底部 |
| closable | boolean | true | 是否显示关闭按钮 |
| fullscreenable | boolean | true | 是否在头部右侧（关闭按钮旁）显示全屏切换按钮；点击后抽屉宽度/高度撑满 100%（按方向取对应维度），再点恢复；使用方提供 `#header` 插槽时不生效 |
| drawerStyle | object | - | 抽屉面板样式；right 方向分层时会自动合入右偏移定位 |
| outsideClosable | boolean | true | 无遮罩叠加态下，点击面板外区域（上层抽屉/页面）是否关闭当前层；走 `onBeforeCancel` 流程可拦截 |
| stackable | boolean | false | 是否参与叠加分层（层级叠加推出展示），仅 right 方向生效、层级不限；默认 false 为 Arco 原生单抽屉渲染（带遮罩、宽度原样透传） |
| onBeforeCancel | () => boolean | - | 关闭前拦截（关闭按钮/遮罩点击/面板外点击共用），返回 false 阻止关闭 |
| confirmOnDirty | boolean \| () => boolean | - | 未保存改动标记；为 true 时关闭前弹内置「当前数据未保存，确定离开吗？」确认框（在 `onBeforeCancel` 之后执行），确认后才关闭 |

层级 z-index 由 Arco popupManager 自动递增，无需手动管理。

## Events

| 事件名 | 参数 | 说明 |
|--------|------|------|
| update:visible | (value: boolean) | 可见状态变化 |
| open | - | 打开时触发 |
| close | - | 关闭时触发 |
| cancel | - | 关闭请求时触发（关闭按钮/遮罩点击/ESC，与 Arco 原生一致） |
| before-open | - | 打开前触发 |
| before-close | - | 关闭前触发 |
| fullscreen-change | (fullscreen: boolean) | 全屏切换；进入为 true、退出为 false；关闭抽屉时若仍全屏也会抛 false |

Arco Drawer 的 `ok`、`cancel` 等其余事件经 `$attrs` 透传，可直接监听。

## Slots

| 插槽名 | 说明 |
|--------|------|
| default | 默认内容区 |
| title | 自定义标题 |
| header | 自定义头部（替换整个头部，含标题与关闭按钮） |
| footer | 自定义底部（缺省时渲染 Arco 默认取消/确定按钮） |
| close-icon | 自定义关闭按钮图标 |

## Methods

| 方法名 | 参数 | 说明 |
|--------|------|------|
| open | - | 打开抽屉 |
| close | - | 直接关闭抽屉（不走拦截） |
| requestClose | - | 走完整关闭拦截流程（`onBeforeCancel` + `confirmOnDirty` 确认）后关闭，供自定义底部「取消」按钮调用 |

## 表单脏检查用法

配合 `useFormDirty`（`src/hooks/useFormDirty.ts`）：快照对比判断表单是否有改动，有改动时关闭抽屉自动二次确认；`a-modal` 页面可用其中的 `confirmUnsavedLeave` 获得同样的统一确认框：

```vue
<template>
  <AdDrawer ref="drawerRef" v-model:visible="visible" title="编辑" :confirm-on-dirty="isDirty">
    <a-form>...</a-form>
    <template #footer>
      <a-button @click="drawerRef?.requestClose()">取消</a-button>
      <a-button type="primary" @click="onSave">保存</a-button>
    </template>
  </AdDrawer>
</template>

<script setup>
import { useFormDirty } from '@/hooks/useFormDirty';

const form = reactive({ name: '' });
// 传 reactive 表单整体对比；只需对比部分字段时传函数：useFormDirty(() => ({ name: form.name }))
const { isDirty, takeSnapshot, clearSnapshot } = useFormDirty(form);
// 表单初始化/详情回填完成后记录对比基准
takeSnapshot();
</script>
```
