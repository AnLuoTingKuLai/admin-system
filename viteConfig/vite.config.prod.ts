import type { UserConfig } from 'vite';

// ================================
// 模块拆包映射（vendor 兜底 node_modules，含 Vue 生态；不单独拆 vue chunk，避免与 polyfills 循环引用）
// ================================
const MODULE_MAP: Record<string, { match: RegExp; jsDir: string; cssDir: string }> = {
  vendor: { match: /node_modules\//, jsDir: 'common/vendor/js', cssDir: 'common/vendor/css' }
};

// ================================
// 静态资源映射
// ================================
const ASSET_MAP = [
  { exts: ['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp'], dir: 'assets/images' },
  { exts: ['woff', 'woff2', 'ttf', 'otf', 'eot'], dir: 'assets/fonts' },
  { exts: ['mp4', 'webm', 'ogg', 'mp3', 'wav', 'flac', 'aac'], dir: 'assets/media' },
  { exts: ['json', 'txt', 'xml'], dir: 'assets/data' }
];

// ================================
// 不参与手动分片的依赖（随 Rollup 默认策略，通常并入入口 chunk）
// ================================
const ARCO_DEPS_RE = /node_modules\/@arco-design\//;
const COLOR_DEPS_RE = /node_modules\/(color|color-string|color-convert|color-name|simple-swizzle)\//;

// ================================
// Vite 构建配置（按 mode 区分：test 环境不压缩，便于排查）
// ================================
export default function viteBuildConfig (mode: string): UserConfig {
  return {
    // ================================
    // 依赖预构建
    // ================================
    optimizeDeps: {
      include: [
        '@arco-design/color',
        'color',
        'color-string',
        'color-convert',
        'color-name',
        'simple-swizzle'
      ]
    },

    build: {
      minify: mode === 'test' ? false : 'esbuild',
      rollupOptions: {
        output: {
          // ✅ JS 文件
          entryFileNames: (chunk) => {
            return getJsDir(chunk.name) + '/[name].[hash].js';
          },
          chunkFileNames: (chunk) => {
            return getJsDir(chunk.name) + '/[name].[hash].js';
          },

          // ✅ CSS / 其他资源
          assetFileNames: (assetInfo) => {
            const assetName = assetInfo.names?.[0] || '';
            const ext = assetName.split('.').pop() || '';

            if (ext === 'css') {
              return getCssDir(assetName) + '/[name].[hash].[ext]';
            }

            for (const rule of ASSET_MAP) {
              if (rule.exts.includes(ext)) {
                return `${rule.dir}/[name].[hash].[ext]`;
              }
            }

            return 'assets/[name].[hash].[ext]';
          },

          // ✅ manualChunks：@arco-design / color 系不手动分片，其余按 MODULE_MAP 分配
          manualChunks (id) {
            if (ARCO_DEPS_RE.test(id) || COLOR_DEPS_RE.test(id)) {
              return undefined;
            }

            for (const key in MODULE_MAP) {
              if (MODULE_MAP[key].match.test(id)) {
                return key;
              }
            }
          }
        }
      },
      chunkSizeWarningLimit: 2000
    }
  };
}

// ================================
// 辅助函数
// ================================
function getJsDir (chunkName: string | undefined) {
  if (!chunkName) return 'js';
  for (const key in MODULE_MAP) {
    if (chunkName.startsWith(key)) return MODULE_MAP[key].jsDir;
  }
  return 'js';
}

function getCssDir (name: string = '') {
  for (const key in MODULE_MAP) {
    if (name.startsWith(key)) return MODULE_MAP[key].cssDir;
  }
  return 'css';
}
