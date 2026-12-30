/**
 * 抽屉栈：页面内同时打开的 AdDrawer 按打开顺序自动分层
 * - 第 1 层贴屏幕右缘，第 2 层起依次叠在上层左侧（层级不限，可多级叠加）
 * - 第 2 层起不显示遮罩（由组件根据 level 决定）
 * - 每层实际宽度受自身左侧剩余空间钳制，层数过多时最左侧层级宽度可被钳至 0
 * - 关闭某一层时级联关闭其左侧所有更晚打开的抽屉
 *
 * 说明：栈为模块级单例，与具体页面/组件无关；抽屉组件本身不做嵌套，
 * 仅 stackable=true 的 right 方向抽屉入栈，使用方在任意位置再开一个即自动成为下一层。
 */

/** 栈内单个抽屉实例 */
interface DrawerStackItem {
  /** 实例 id（模块级自增，多个页面组件共存时也不会重名） */
  id: number;
  /** 期望宽度（px，数字） */
  expectedWidth: ComputedRef<number>;
  /** 请求关闭（级联关闭时调用，内部将 visible 置为 false） */
  requestClose: () => void;
}

/** 全局抽屉栈：栈底为最早打开的抽屉。必须用 shallowRef + 不可变更新：
 * ref/reactive 会在运行时深度解包元素内的 ComputedRef，导致 expectedWidth.value 失效 */
const stack = shallowRef<DrawerStackItem[]>([]);

/** 视口宽度：用于宽度钳制，模块级只监听一次 resize */
const viewportWidth = ref(typeof window === 'undefined' ? 1920 : window.innerWidth);

let nextId = 0;
let resizeBound = false;

function ensureResizeListener () {
  if (resizeBound || typeof window === 'undefined') return;
  resizeBound = true;
  window.addEventListener('resize', () => {
    viewportWidth.value = window.innerWidth;
  });
}

/** 各层实际宽度（从栈底到栈顶）：受右侧剩余空间钳制 */
const actualWidths = computed(() => {
  let offset = 0;
  return stack.value.map((item) => {
    const width = Math.max(Math.min(item.expectedWidth.value, viewportWidth.value - offset), 0);
    offset += width;
    return width;
  });
});

/** 关闭 idx 层及其左侧所有更晚打开的抽屉（级联） */
function removeAtAndCascade (idx: number) {
  const cascadeItems = stack.value.slice(idx + 1);
  stack.value = stack.value.slice(0, idx);
  // 被级联的抽屉 watcher 触发时已不在栈中，会直接跳过，天然幂等
  for (const upper of cascadeItems) {
    upper.requestClose();
  }
}

export interface UseDrawerStackOptions {
  /** 抽屉显隐（组件内 v-model 代理） */
  visible: Ref<boolean>;
  /** 期望宽度（px，数字） */
  expectedWidth: ComputedRef<number>;
  /** 请求关闭抽屉 */
  requestClose: () => void;
  /** 是否参与分层（组件侧由 placement=right 且 stackable=true 决定，默认 true） */
  enabled?: Ref<boolean>;
}

export interface UseDrawerStackReturn {
  /** 当前层级：0 为贴屏幕右缘的第 1 层；不在栈中时保留最后层级（供离场动画使用） */
  level: Ref<number>;
  /** 面板距屏幕右缘的偏移（px），用于覆盖 arco 的 right: 0 定位 */
  offsetRight: Ref<number>;
  /** 钳制后的实际宽度（px），最大不超过自身左侧剩余空间 */
  clampedWidth: Ref<number>;
}

export function useDrawerStack (options: UseDrawerStackOptions): UseDrawerStackReturn {
  const { visible, expectedWidth, requestClose, enabled } = options;
  const id = ++nextId;
  ensureResizeListener();

  const item: DrawerStackItem = { id, expectedWidth, requestClose };

  const isEnabled = () => enabled?.value ?? true;

  const liveIndex = () => stack.value.findIndex((it) => it.id === id);

  // 用 ref + watchEffect 同步：出栈（含被级联移除）后保留最后状态，供 300ms 离场动画使用
  const level = ref(-1);
  const offsetRight = ref(0);
  const clampedWidth = ref(expectedWidth.value);

  watchEffect(() => {
    const idx = liveIndex();
    if (idx === -1) return;
    level.value = idx;
    const widths = actualWidths.value;
    offsetRight.value = widths.slice(0, idx).reduce((sum, w) => sum + w, 0);
    clampedWidth.value = widths[idx] ?? expectedWidth.value;
  });

  watch(
    visible,
    (val) => {
      if (!isEnabled()) return;
      if (val) {
        // 层级不限：直接压栈，新抽屉叠到当前所有层左侧
        stack.value = [...stack.value, item];
        return;
      }
      const idx = liveIndex();
      // 不在栈中：非 right 抽屉、或已被级联移除，无需处理
      if (idx === -1) return;
      removeAtAndCascade(idx);
    },
    // sync：visible 变化当帧完成出入栈，保证首次渲染/级联时状态已就绪
    { flush: 'sync' }
  );

  // 组件被 v-if/unmountOnClose 销毁时兜底出栈，避免残留占位
  onScopeDispose(() => {
    const idx = liveIndex();
    if (idx !== -1) removeAtAndCascade(idx);
  });

  return { level, offsetRight, clampedWidth };
}
