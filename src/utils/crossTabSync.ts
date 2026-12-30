const CHANNEL_NAME = '__app_cross_tab_sync_channel__';

let channel: BroadcastChannel | null = null;
if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
  try {
    channel = new BroadcastChannel(CHANNEL_NAME);
  } catch (e) {
    console.warn('[CrossTabSync] 初始化广播通道失败:', e);
  }
}

/**
 * 广播退出登录事件给其他标签页/窗口
 */
export function broadcastLogout (): void {
  try {
    channel?.postMessage({ type: 'LOGOUT', timestamp: Date.now() });
  } catch {
    // 忽略异常
  }
}

/**
 * 广播重新登录事件给其他标签页/窗口
 */
export function broadcastLogin (): void {
  try {
    channel?.postMessage({ type: 'LOGIN', timestamp: Date.now() });
  } catch {
    // 忽略异常
  }
}

/**
 * 跨标签页 / 跨拆分窗口会话感知与状态同步
 *
 * 采用双通道安全架构：
 * 1. 通道一：BroadcastChannel 内存级秒级广播（0 延迟直接送达各标签页及拆分窗口）；
 * 2. 通道二：原生 window storage 事件双重兜底（监听 token 与 pinia-user 变动）；
 * 3. 彻底解耦：绝不导入 @/router 与 @/store，彻底杜绝任何模块循环依赖（Circular Dependency）。
 */
export function initCrossTabSync (): void {
  if (typeof window === 'undefined') return;

  let hasNotified = false;

  const triggerLogoutNotification = () => {
    const hash = window.location.hash || '';
    const isAtLogin = hash.includes('/login');

    if (isAtLogin || hasNotified) return;
    hasNotified = true;

    Modal.warning({
      title: '会话已失效',
      content: '检测到当前账号已在其他浏览器窗口退出登录。为保障业务数据安全，请重新登录。',
      okText: '重新登录',
      escToClose: false,
      maskClosable: false,
      onOk: () => {
        hasNotified = false;
        window.location.href = '/#/login';
        window.location.reload();
      }
    });
  };

  const triggerLoginNotification = () => {
    const hash = window.location.hash || '';
    const isAtLogin = hash.includes('/login');

    if (isAtLogin) {
      window.location.reload();
      return;
    }

    if (hasNotified) return;
    hasNotified = true;

    Modal.info({
      title: '登录状态已更新',
      content: '检测到在其他浏览器窗口已重新登录账号。请重新加载页面以应用最新权限与菜单。',
      okText: '立即重新加载',
      escToClose: false,
      maskClosable: false,
      onOk: () => {
        hasNotified = false;
        window.location.reload();
      }
    });
  };

  // 通道 1：BroadcastChannel 即时通知
  if (channel) {
    channel.onmessage = (event: MessageEvent<{ type?: string }>) => {
      if (!event.data) return;
      if (event.data.type === 'LOGOUT') {
        triggerLogoutNotification();
      } else if (event.data.type === 'LOGIN') {
        triggerLoginNotification();
      }
    };
  }

  // 通道 2：原生 Storage 事件兜底监听
  window.addEventListener('storage', (event) => {
    // 1. 监听 token 键（登出时 removeItem 或置空）
    if (event.key === 'token') {
      if (!event.newValue) {
        triggerLogoutNotification();
      } else if (event.newValue !== event.oldValue) {
        triggerLoginNotification();
      }
      return;
    }

    // 2. 监听 pinia-user 状态键（登出 reset 时 token 置空）
    if (event.key === 'pinia-user') {
      try {
        const newVal = event.newValue ? JSON.parse(event.newValue) : null;
        if (!newVal || !newVal.token) {
          triggerLogoutNotification();
        }
      } catch {
        // 忽略非 JSON 异常
      }
    }
  });
}
