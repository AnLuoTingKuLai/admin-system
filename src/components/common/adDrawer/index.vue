<template>
  <a-drawer
    v-model:visible="drawerVisible"
    :title="title"
    :width="effectiveWidth"
    :height="effectiveHeight"
    :placement="placement"
    :mask="effectiveMask"
    :mask-closable="maskClosable"
    :esc-to-close="escToClose"
    :unmount-on-close="unmountOnClose"
    :footer="footer"
    :closable="closable"
    :drawer-style="mergedDrawerStyle"
    :on-before-cancel="onCloseIntercept"
    :class="{ 'ad-drawer--stacked': isStacked, 'ad-drawer--outside-closable': outsideClosableEnabled }"
    v-bind="$attrs"
    @click.self="onOutsideClick"
    @open="$emit('open')"
    @close="onDrawerClose"
    @cancel="$emit('cancel')"
    @before-open="$emit('before-open')"
    @before-close="$emit('before-close')"
  >
    <!--
      接管头部：保持 Arco 原生结构（标题 + 右侧控制区），在关闭按钮左侧追加全屏切换；
      使用方提供 header 插槽时整体让位（与 Arco 原生一致，标题/控制区全部交给使用方）
    -->
    <template #header>
      <slot name="header">
        <div
          v-if="$slots.title || title"
          class="arco-drawer-title"
        >
          <slot name="title">{{ title }}</slot>
        </div>
        <div class="ad-drawer__controls">
          <span
            v-if="fullscreenable"
            class="ad-drawer__controlBtn"
            :aria-label="isFullscreen ? '退出全屏' : '全屏'"
            @click="toggleFullscreen"
          >
            <IconFullscreenExit v-if="isFullscreen" />
            <IconFullscreen v-else />
          </span>
          <span
            v-if="closable"
            class="ad-drawer__controlBtn"
            aria-label="Close"
            @click="onCloseBtnClick"
          >
            <slot name="close-icon"><IconClose /></slot>
          </span>
        </div>
      </slot>
    </template>

    <slot></slot>

    <!-- 仅在使用方提供底部插槽时才转发，避免覆盖 Arco 默认底部按钮区 -->
    <template
      v-if="$slots.footer"
      #footer
    >
      <slot name="footer"></slot>
    </template>
  </a-drawer>
</template>

<script setup lang="ts">
import { IconClose, IconFullscreen, IconFullscreenExit } from '@arco-design/web-vue/es/icon';
import { confirmUnsavedLeave } from '@/hooks/useFormDirty';
import { useDrawerStack } from './drawerStack';

defineOptions({ name: 'AdDrawer', inheritAttrs: false });

defineSlots<{
  default?:() => any;
  title?: () => any;
  header?: () => any;
  footer?: () => any;
  'close-icon'?: () => any;
}>();

const props = withDefaults(defineProps<{
  visible?: boolean;
  defaultVisible?: boolean;
  title?: string;
  width?: number | string;
  height?: number | string;
  placement?: 'right' | 'left' | 'top' | 'bottom';
  mask?: boolean;
  maskClosable?: boolean;
  escToClose?: boolean;
  unmountOnClose?: boolean;
  footer?: boolean;
  closable?: boolean;
  /** 是否在头部右侧（关闭按钮旁）显示全屏切换按钮，默认 true；使用方提供 header 插槽时不生效 */
  fullscreenable?: boolean;
  drawerStyle?: Record<string, string | number>;
  /** 无遮罩叠加态下，点击面板外区域（上层抽屉/页面）是否关闭当前层，默认 true */
  outsideClosable?: boolean;
  /** 是否参与自动分层（层级叠加推出展示），默认 false；仅 right 方向生效，开启后页面内再开的 AdDrawer 依次叠加到上层左侧，层级不限 */
  stackable?: boolean;
  /** 关闭前拦截（关闭按钮/遮罩点击/面板外点击共用），返回 false 阻止关闭 */
  onBeforeCancel?:() => boolean;
  /** 未保存改动标记（常传 useFormDirty 的 isDirty）：为 true 时关闭前弹内置二次确认，确认后才关闭 */
  confirmOnDirty?: boolean | (() => boolean);
}>(), {
  visible: undefined,
  defaultVisible: false,
  title: '',
  width: 800,
  height: undefined,
  placement: 'right',
  mask: undefined,
  maskClosable: true,
  escToClose: true,
  unmountOnClose: true,
  footer: true,
  closable: true,
  fullscreenable: true,
  drawerStyle: undefined,
  outsideClosable: true,
  stackable: false,
  onBeforeCancel: undefined,
  confirmOnDirty: undefined
});

const emit = defineEmits<{
  'update:visible': [value: boolean];
  'open': [];
  'close': [];
  /** 关闭请求（自绘关闭按钮直接抛出；遮罩/ESC 由 Arco 抛出后经模板转发），保持与 Arco 原生一致 */
  'cancel': [];
  'before-open': [];
  'before-close': [];
  /** 全屏切换：true=进入全屏，false=退出全屏（关闭抽屉时若仍全屏也会抛 false） */
  'fullscreen-change': [fullscreen: boolean];
}>();

// 全屏态：开启后宽度/高度撑满 100%（按方向取对应维度）
const isFullscreen = ref(false);
const toggleFullscreen = () => {
  isFullscreen.value = !isFullscreen.value;
  emit('fullscreen-change', isFullscreen.value);
};

/** 关闭时复位全屏，避免下次打开仍撑满；若当时为全屏则补抛 false 供使用方重挂载表格等 */
const resetFullscreenOnClose = () => {
  if (!isFullscreen.value) return;
  isFullscreen.value = false;
  emit('fullscreen-change', false);
};

// 主抽屉显隐：受控时跟随 props.visible，非受控时落内部状态
const innerVisible = ref(props.defaultVisible);
const drawerVisible = computed<boolean>({
  get: () => props.visible ?? innerVisible.value,
  set: (val) => {
    innerVisible.value = val;
    emit('update:visible', val);
  }
});

// 仅 right 方向的抽屉参与自动分层（页面内再开一个 AdDrawer 即自动成为下一层）
const isRightPlacement = computed(() => props.placement === 'right');

// 分层总开关：right 方向且显式开启 stackable 时才入栈；未开启时按 Arco 原生单抽屉渲染（带遮罩、宽度透传）
const stackEnabled = computed(() => isRightPlacement.value && props.stackable);

// 期望宽度（数字）：字符串宽度尝试解析，失败回退默认 480
const expectedWidth = computed(() => {
  const width = Number(props.width);
  return Number.isFinite(width) && width > 0 ? width : 480;
});

const { level, offsetRight, clampedWidth } = useDrawerStack({
  visible: drawerVisible,
  expectedWidth,
  requestClose: () => { drawerVisible.value = false; },
  enabled: stackEnabled
});

// 第 2 层起（叠在上层左侧）标记：用于关闭遮罩点击穿透与展开动画
const isStacked = computed(() => stackEnabled.value && level.value > 0);

// 遮罩：未显式传 mask 时，第 1 层带遮罩、第 2 层起不带遮罩
const effectiveMask = computed(() => props.mask ?? level.value <= 0);

// 无遮罩叠加态 + outsideClosable：容器恢复点击拦截，点面板外区域（上层抽屉/页面）关闭当前层
const outsideClosableEnabled = computed(() => isStacked.value && !effectiveMask.value && props.outsideClosable);

/** 关闭拦截统一入口：先走使用方 onBeforeCancel，再按 confirmOnDirty 弹内置未保存确认框 */
const onCloseIntercept = (): boolean => {
  if (props.onBeforeCancel?.() === false) return false;
  const dirty = typeof props.confirmOnDirty === 'function' ? props.confirmOnDirty() : props.confirmOnDirty;
  if (dirty) {
    confirmUnsavedLeave(() => { drawerVisible.value = false; });
    return false;
  }
  return true;
};

/** 点击面板外区域：走统一关闭拦截流程，被拦截时不关闭 */
const onOutsideClick = () => {
  if (!outsideClosableEnabled.value) return;
  if (!onCloseIntercept()) return;
  drawerVisible.value = false;
};

// 宽度：全屏优先；分层模式下使用栈钳制后的实际宽度；未参与分层时原样透传（保留字符串宽度）
const isHorizontalPlacement = computed(() => props.placement === 'right' || props.placement === 'left');
const effectiveWidth = computed(() => {
  if (isFullscreen.value && isHorizontalPlacement.value) return '100%';
  return stackEnabled.value ? clampedWidth.value : props.width;
});

// 高度：仅 top / bottom 方向的全屏取 100%，其余透传
const effectiveHeight = computed(() => (isFullscreen.value && !isHorizontalPlacement.value ? '100%' : props.height));

// 定位：分层模式下按层级向右偏移，叠在上层抽屉左缘；全屏或未参与分层时透传 drawerStyle
const mergedDrawerStyle = computed(() => {
  if (!stackEnabled.value || isFullscreen.value) return props.drawerStyle;
  return { ...props.drawerStyle, right: `${offsetRight.value}px` };
});

/** 自绘关闭按钮：与 Arco handleCancel 同序——先关闭拦截，再抛 cancel，最后关闭 */
const onCloseBtnClick = () => {
  if (!onCloseIntercept()) return;
  emit('cancel');
  drawerVisible.value = false;
};

/** 走完整关闭拦截流程后关闭，供业务自定义「取消」按钮调用 */
const requestClose = () => {
  if (onCloseIntercept()) drawerVisible.value = false;
};

/** Arco close：先复位全屏，再向外抛 close */
const onDrawerClose = () => {
  resetFullscreenOnClose();
  emit('close');
};

// 暴露方法
defineExpose({
  open: () => { drawerVisible.value = true; },
  close: () => { drawerVisible.value = false; },
  /** 走完整关闭拦截流程（业务钩子 + 脏检查确认）后关闭，供自定义底部「取消」按钮调用 */
  requestClose
});
</script>

<style lang="less">
// 头部右侧控制区：全屏切换 + 关闭按钮。
// 无标题时靠 margin-left: auto 右对齐；按钮样式对齐 Arco icon-hover（圆形 hover 底色），与原生关闭按钮视觉一致
.ad-drawer__controls {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-left: auto;
}

.ad-drawer__controlBtn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  color: var(--color-text-1);
  font-size: 16px;
  border-radius: 50%;
  cursor: pointer;
  transition: background-color 0.1s;

  &:hover {
    background-color: var(--color-fill-2);
  }
}

// 第 2 层起的抽屉（叠在上层左侧）：
// 1. 默认放行上层抽屉区域的点击（pointer-events: none），仅面板自身可交互；
//    outsideClosable 生效时容器恢复拦截，点击面板外区域关闭当前层（@click.self 过滤面板内点击）
// 2. 覆盖 arco 的整屏滑入动画，改为从自身右缘（即上层抽屉左缘）以 clip-path 展开/收拢
// 3. 面板右缘全高边线：与上层抽屉之间从 header 到 footer 的分隔线
.ad-drawer--stacked {
  pointer-events: none;

  &.ad-drawer--outside-closable {
    pointer-events: auto;
  }

  .arco-drawer {
    pointer-events: auto;
    border-right: 1px solid var(--color-border);

    &.slide-right-drawer-enter-active,
    &.slide-right-drawer-leave-active {
      clip-path: inset(0 0 0 0);
      transition: clip-path 0.3s ease;
    }

    &.slide-right-drawer-enter-from,
    &.slide-right-drawer-leave-to {
      transform: none;
      clip-path: inset(0 0 0 100%);
    }
  }
}
</style>
