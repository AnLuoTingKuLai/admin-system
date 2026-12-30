/**
 * AI 接口类型：翻译、查订单、文学分析。
 * 与 aiApi 模块各方法一一对应；拦截器已剥离信封，Result 只描述 data 本体。
 * 以 AiAgentResult 为主实体，查订单 / 文学分析出参与结构化字段同源引用。
 */

/** 订单查询结构化回复 */
export interface AiOrderReply {
  /** 固定为 order，表示订单查询结果 */
  kind: 'order';
  /** 订单编号 */
  order_id: string;
  /** 订单状态文案 */
  status: string;
  /** 面向用户的 Markdown 正文 */
  markdown: string;
}

/** 文学/文档分析结构化回复 */
export interface AiLiteraryReply {
  /** 固定为 literary，表示文学分析结果 */
  kind: 'literary';
  /** 包含子串 Gatsby 的行数；同行多次只计 1 */
  gatsby_line_count: number;
  /** 第一个包含 Daisy 的行号；未找到时省略 */
  daisy_first_line?: number;
  /** 两句中性语言概要 */
  summary: string;
  /** 面向用户的 Markdown 正文 */
  markdown: string;
}

/** 缺参追问结构化回复 */
export interface AiClarifyReply {
  /** 固定为 clarify，表示需要用户补充信息 */
  kind: 'clarify';
  /** 向用户追问的简短问题 */
  question: string;
}

/** Agent 最终结构化回复，靠 kind 区分 */
export type AiAgentStructuredResponse =
  | AiOrderReply
  | AiLiteraryReply
  | AiClarifyReply;

/** 查订单 / 文学分析共用出参 */
export interface AiAgentResult {
  /** 结构化对象；未产出时为 null */
  structured_response: AiAgentStructuredResponse | null;
  /** 可直接展示的文本，优先使用 markdown */
  agent_output: string;
}

// ====== 翻译 ======

/** POST /ai/translate 入参 */
export interface PostAiTranslateParams {
  /** 目标语言 */
  language: string;
  /** 待译原文 */
  text: string;
}

/** POST /ai/translate 出参：初译 + 润色 */
export interface PostAiTranslateResult {
  /** 初译译文 */
  translation: string;
  /** 润色译文；未走润色时为空串 */
  polished: string;
}

// ====== 查订单 ======

/** POST /ai/query_order 入参 */
export interface PostAiQueryOrderParams {
  /** 用户原问题；含订单号时可直接查 */
  content: string;
}

/** POST /ai/query_order 出参 */
export type PostAiQueryOrderResult = AiAgentResult;

// ====== 文学分析 ======

/** POST /ai/literary_analysis 入参 */
export interface PostAiLiteraryAnalysisParams {
  /** 用户原问题；含文档 URL 或相对路径时可直接分析 */
  content: PostAiQueryOrderParams['content'];
}

/** POST /ai/literary_analysis 出参 */
export type PostAiLiteraryAnalysisResult = AiAgentResult;
