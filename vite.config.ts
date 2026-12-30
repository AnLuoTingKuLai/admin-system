import UnoCSS from 'unocss/vite';
import vue from '@vitejs/plugin-vue';
import vueJsx from '@vitejs/plugin-vue-jsx';
import { fileURLToPath, URL } from 'node:url';
import AutoImport from 'unplugin-auto-import/vite';
import vueDevTools from 'vite-plugin-vue-devtools';
import { nodePolyfills } from 'vite-plugin-node-polyfills';
import { defineConfig, mergeConfig, type Plugin } from 'vite';
import viteBuildConfig from './viteConfig/vite.config.prod';

const BUILD_TIME = Date.now();

/**
 * 静态版本文件生成插件：
 * 构建时向产物根目录写入 version.json，供客户端检测更新（兼容 Jenkins 构建部署检测）
 */
function versionPlugin (buildTime: number): Plugin {
  return {
    name: 'vite-plugin-version-json',
    generateBundle () {
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: JSON.stringify({
          version: buildTime,
          buildTime: new Date(buildTime).toLocaleString()
        }, null, 2)
      });
    },
    configureServer (server) {
      server.middlewares.use((req, res, next) => {
        if (req.url && req.url.includes('version.json')) {
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({
            version: buildTime,
            buildTime: new Date(buildTime).toLocaleString()
          }));
          return;
        }
        next();
      });
    }
  };
}

// ================================
// Vite 配置
// ================================
export default defineConfig(({ mode }) => mergeConfig({
  define: {
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false',
    __APP_BUILD_TIME__: JSON.stringify(BUILD_TIME)
  },
  plugins: [
    vue(),
    vueJsx(),
    vueDevTools(),
    UnoCSS(),
    versionPlugin(BUILD_TIME),
    // polyfill Node 内置模块（events/stream/vm/buffer/crypto 等），
    // 消除 "Module xxx has been externalized" 警告；未用到的模块会被 tree-shaking 掉
    nodePolyfills(),
    AutoImport({
      imports: [
        'vue',
        'vue-router',
        'pinia',
        {
          '@arco-design/web-vue': ['Message', 'Tag', 'Link', 'Modal']
        }
      ],
      dts: 'src/types/auto-imports.d.ts',
      eslintrc: {
        enabled: true,
        filepath: './build/json/.eslintrc-auto-import.json',
        globalsPropValue: true
      }
    })
  ],
  server: {
    open: true,
    host: '0.0.0.0',
    port: 8888,
    headers: {
      'Cache-Control': 'no-store'
    },
    watch: {
      awaitWriteFinish: {
        stabilityThreshold: 100,
        pollInterval: 50
      }
    },
    fs: {
      strict: true
    },
    proxy: {
      // 开发态请求 /api/*，转发前去掉 /api，对齐 python-system 的 /ai/* 路径
      '/api': {
        target: 'http://127.0.0.1:8000/',
        changeOrigin: true,
        rewrite: (path: string) => path.replace(/^\/api/, '')
      }

    }
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  }
}, viteBuildConfig(mode)));
