<script lang="ts">
/**
 * AdHighlightText：文本关键词高亮组件。
 */
import type { AdHighlightTextProps } from './types';
import { highlightText } from '@/utils/highlightText';

export default defineComponent({
  name: 'AdHighlightText',
  props: {
    text: {
      type: [String, Number] as PropType<AdHighlightTextProps['text']>,
      default: undefined
    },
    keyword: {
      type: [String, Number] as PropType<AdHighlightTextProps['keyword']>,
      default: undefined
    }
  },
  setup (props: AdHighlightTextProps) {
    return () => highlightText(props.text, props.keyword);
  }
});
</script>
