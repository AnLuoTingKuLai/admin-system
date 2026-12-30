/**
 * AI 接口：翻译、查订单、文学分析。
 * 路径对齐 python-system：/ai/translate、/ai/query_order、/ai/literary_analysis。
 * POST 按本系统约定用 { params } 包装；LLM 请求单独放宽超时。
 */
import type {
  PostAiTranslateParams,
  PostAiTranslateResult,
  PostAiQueryOrderParams,
  PostAiQueryOrderResult,
  PostAiLiteraryAnalysisParams,
  PostAiLiteraryAnalysisResult
} from '@/api/types/aiApi';
import axios from '@/api/axios';

/** LLM 请求可能较久，避免被全局 30s 超时打断 */
const AI_REQUEST_TIMEOUT_MS = 180_000;

/**
 * 翻译：初译；原文超过长度阈值时再润色。
 * @param params language 为目标语，text 为原文
 */
export function postAiTranslate (params: PostAiTranslateParams) {
  return axios.post<PostAiTranslateResult>(
    '/ai/translate',
    { params },
    { timeout: AI_REQUEST_TIMEOUT_MS }
  );
}

/**
 * 按用户问题查订单状态。
 * @param params content 为用户原问题
 */
export function postAiQueryOrder (params: PostAiQueryOrderParams) {
  return axios.post<PostAiQueryOrderResult>(
    '/ai/query_order',
    { params },
    { timeout: AI_REQUEST_TIMEOUT_MS }
  );
}

/**
 * 按 URL 或路径做文学/文档分析。
 * @param params content 为用户原问题
 */
export function postAiLiteraryAnalysis (params: PostAiLiteraryAnalysisParams) {
  return axios.post<PostAiLiteraryAnalysisResult>(
    '/ai/literary_analysis',
    { params },
    { timeout: AI_REQUEST_TIMEOUT_MS }
  );
}
