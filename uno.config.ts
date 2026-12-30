import { defineConfig } from 'unocss';
import presetWind3 from '@unocss/preset-wind3';

export default defineConfig({
  presets: [
    presetWind3()
  ],
  // 关闭 preflight，避免与 Arco Design 冲突
  preflights: []
});
