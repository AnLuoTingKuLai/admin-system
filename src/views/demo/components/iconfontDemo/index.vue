<template>
  <!-- Iconfont 图标库演示：搜索与复制使用代码 -->
  <AdMainContent>
  <a-card
    title="Iconfont 图标库"
    class="demo-card"
  >
    <div class="demo-row">
      <a-input
        v-model="keyword"
        placeholder="按名称 / class 搜索图标，点击图标复制使用代码"
        allow-clear
        style="width: 320px"
      />
      <span class="demo-label">共 {{ filteredGlyphs.length }} 个图标（源文件：src/assets/iconfont/iconfont.json）</span>
    </div>

    <div class="iconfont-demo__grid">
      <div
        v-for="glyph in filteredGlyphs"
        :key="glyph.icon_id"
        class="iconfont-demo__cell"
        @click="onCopy(glyph)"
      >
        <i
          class="iconfont iconfont-demo__icon"
          :class="`icon-${glyph.font_class}`"
        />
        <div class="iconfont-demo__name">{{ glyph.name }}</div>
        <div class="iconfont-demo__class">icon-{{ glyph.font_class }}</div>
      </div>
      <a-empty
        v-if="!filteredGlyphs.length"
        description="无匹配图标"
        class="iconfont-demo__empty"
      />
    </div>
  </a-card>
  </AdMainContent>
</template>

<script setup lang="ts">
/**
 * Iconfont 图标库展示：读取 iconfont.json 全量渲染，支持搜索与点击复制使用代码
 */
import { copyText } from '@/hooks/useClipboard';
import iconfontJson from '@/assets/iconfont/iconfont.json';
import '../../styles/demo.less';

defineOptions({ name: 'IconfontDemo' });

interface IconGlyph {
  icon_id: string;
  name: string;
  font_class: string;
  unicode: string;
}

/** 全量图标（iconfont.json 为 iconfont.cn 导出的元数据，更新图标包后自动同步） */
const GLYPH_LIST = iconfontJson.glyphs as IconGlyph[];

const keyword = ref('');

/** 按名称 / class 模糊过滤 */
const filteredGlyphs = computed(() => {
  const kw = keyword.value.trim().toLowerCase();
  if (!kw) return GLYPH_LIST;
  return GLYPH_LIST.filter((glyph) =>
    glyph.name.toLowerCase().includes(kw) || glyph.font_class.toLowerCase().includes(kw)
  );
});

/** 点击复制完整使用代码（与项目内图标用法一致），与项目内其他复制交互一致 */
const onCopy = (glyph: IconGlyph) => {
  const usageCode = `<i class="iconfont icon-${glyph.font_class}" />`;
  return copyText(usageCode, { successText: `已复制 ${usageCode}` });
};
</script>

<style lang="less" scoped>
.iconfont-demo {
  &__grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
    gap: 12px;
    margin-top: 16px;
  }

  &__cell {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 16px 8px 12px;
    cursor: pointer;
    border: 1px solid var(--color-neutral-3);
    border-radius: var(--border-radius-medium);
    transition: border-color 0.2s, box-shadow 0.2s;

    &:hover {
      border-color: rgb(var(--primary-6));
      box-shadow: 0 2px 8px rgba(var(--primary-6), 0.15);
    }
  }

  &__icon {
    font-size: 28px;
    color: var(--color-text-1);
  }

  &__name {
    margin-top: 8px;
    font-size: 13px;
    color: var(--color-text-1);
  }

  &__class {
    margin-top: 4px;
    overflow: hidden;
    font-size: 12px;
    color: var(--color-text-3);
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 100%;
  }

  &__empty {
    grid-column: 1 / -1;
  }
}
</style>
