/** Prompt 生成相关 API */
import apiClient from './client';

/**
 * 生成 Prompt
 * @param {Object} data - { model_target, role, context, task, constraints, output_format, example }
 */
export function generatePrompt(data) {
  return apiClient.post('/prompt/generate', data);
}

/**
 * 自动补全建议
 * @param {Object} data - 当前表单数据
 */
export function autoComplete(data) {
  return apiClient.post('/prompt/auto-complete', data);
}
