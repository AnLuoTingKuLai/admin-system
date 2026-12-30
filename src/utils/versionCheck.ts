/* global __APP_BUILD_TIME__ */
import type { Router } from 'vue-router';
import { Notification, Button } from '@arco-design/web-vue';

/**
 * 远程版本元信息
 */
interface RemoteVersionInfo {
  version: number;
  buildTime?: string;
}

/** 是否已有弹窗在展示，防止多处并发触发重复弹窗 */
let hasNotified = false;
let pollingTimer: number | undefined;

/**
 * 动态推导 version.json 的绝对请求地址：
 * 本项目采用 Hash 路由，window.location.pathname 代表当前 index.html 所在的真实物理目录。
 * 无论测试环境、正式环境配置了何种前缀（如 /test-prefix/ 或 /prod-admin/），都能自适应定位到同级静态文件。
 */
function getVersionJsonUrl (): string {
  if (typeof window === 'undefined') return '/version.json';

  const pathname = window.location.pathname || '/';
  const directory = pathname.substring(0, pathname.lastIndexOf('/') + 1) || '/';
  const origin = window.location.origin;
  const basePrefix = `${origin}${directory.endsWith('/') ? directory : `${directory}/`}`;
  return `${basePrefix}version.json?_t=${Date.now()}`;
}

/**
 * 检查服务端是否有新构建版本
 */
export async function checkSystemVersion (): Promise<boolean> {
  if (hasNotified) return false;

  // 避免在无 window 环境或未注入构建时间戳时执行
  if (typeof window === 'undefined' || typeof __APP_BUILD_TIME__ === 'undefined') {
    return false;
  }

  try {
    const requestUrl = getVersionJsonUrl();
    const response = await fetch(requestUrl, {
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache'
      }
    });
    if (!response.ok) return false;

    const data = (await response.json()) as RemoteVersionInfo;
    const remoteVersion = Number(data.version);
    const localVersion = Number(__APP_BUILD_TIME__);

    // 如果服务端版本与本地构建版本不一致（即 Jenkins 或本地打包部署了新代码）
    if (remoteVersion && remoteVersion !== localVersion) {
      hasNotified = true;
      showUpdateNotification(data.buildTime);
      return true;
    }
  } catch (err) {
    // 静态文件请求失败不阻塞任何主业务
    console.debug('[versionCheck] 版本检测跳过:', err);
  }
  return false;
}

/**
 * 弹出版本更新通知卡片
 */
/**
 * 强制无缓存重载页面：给当前 URL 替换时间戳参数，彻底击穿浏览器对 index.html 的磁盘强缓存
 */
function forceHardReload () {
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('_v', String(Date.now()));
    window.location.replace(url.toString());
  } catch {
    window.location.reload();
  }
}

function showUpdateNotification (remoteBuildTime?: string) {
  const notificationId = 'system-version-update-notify';
  Notification.remove(notificationId);

  Notification.info({
    id: notificationId,
    title: '系统版本更新',
    content: remoteBuildTime
      ? `检测到系统已发布新版本（构建时间：${remoteBuildTime}），建议立即刷新以加载最新功能。`
      : '检测到系统已发布新版本，建议立即刷新以加载最新功能。',
    duration: 0,
    position: 'topRight',
    closable: true,
    footer: () =>
      h('div', { style: 'display: flex; gap: 8px; justify-content: flex-end; margin-top: 12px; width: 100%;' }, [
        h(
          Button,
          {
            size: 'small',
            onClick: () => {
              Notification.remove(notificationId);
            }
          },
          () => '取消'
        ),
        h(
          Button,
          {
            size: 'small',
            type: 'primary',
            onClick: () => {
              forceHardReload();
            }
          },
          () => '刷新'
        )
      ])
  });
}

/**
 * 初始化版本检测机制（集成路由后置守卫与后台低频定时轮询）
 * @param router VueRouter 实例
 * @param intervalMs 轮询间隔（默认 5 分钟）
 */
export function initVersionCheck (router?: Router, intervalMs = 5 * 60 * 1000) {
  // 1. 路由切换时静默检查
  if (router) {
    router.afterEach(() => {
      checkSystemVersion();
    });
  }

  // 2. 定时轮询
  clearInterval(pollingTimer);
  pollingTimer = window.setInterval(() => {
    checkSystemVersion();
  }, intervalMs);
}
