/**
 * RenderDom：在模板里执行 Arco 原生签名 render 函数的函数式桥接组件。
 * <a-table-column> 模板用法下 Arco 不读取列配置上的 render / 函数式 title，
 * 这里按原生约定补调：单元格 ({ record, column, rowIndex }) => VNodeChild；表头 title 函数无参。
 * 函数式组件每次渲染都会重新执行，列显隐 / 重置后复用不存在缓存分支问题。
 */
import type { VNodeChild } from 'vue';

interface RenderDomProps {
  /** Arco 原生签名的渲染函数；表头场景为无参 RenderFunction */
  render?: (data?: any) => VNodeChild;
  /** 单元格场景的调用参数 { record, column, rowIndex }；表头场景不传 */
  data?: Record<string, any>;
}

export const RenderDom = (props: RenderDomProps) => props.render?.(props.data) ?? null;
RenderDom.props = ['render', 'data'];
