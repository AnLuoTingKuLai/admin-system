/**
 * 文本高亮工具。
 */

/** 转义正则特殊字符 */
const escapeRegExp = (str: string) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * 高亮文本中匹配关键词的部分。
 */
export const highlightText = (text?: string | number | null, keyword?: string | number | null): VNode => {
  const textValue = text == null ? '' : String(text);
  const keywordValue = keyword == null ? '' : String(keyword);
  const displayText = textValue || '—';
  const trimmedKeyword = keywordValue.trim();
  if (!textValue || !trimmedKeyword) {
    return h('span', null, displayText);
  }

  const regex = new RegExp(`(${escapeRegExp(trimmedKeyword)})`, 'gi');
  const parts = textValue.split(regex);

  return h('span', null, parts.map((part, index) => {
    if (part.toLowerCase() === trimmedKeyword.toLowerCase()) {
      return h('span', {
        key: `${part}-${index}`,
        style: { color: '#FF7D00' }
      }, part);
    }
    return part;
  }));
};
