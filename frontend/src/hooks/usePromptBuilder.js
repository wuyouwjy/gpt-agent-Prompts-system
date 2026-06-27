/** Prompt 生成器自定义 Hook — 管理表单状态和生成逻辑 */
import { useState, useCallback } from 'react';
import { generatePrompt, autoComplete } from '../api/prompt';
import { message } from 'antd';

// 初始表单值
const INITIAL_FORM = {
  model_target: 'ChatGPT',
  role: '',
  context: '',
  task: '',
  constraints: '',
  output_format: 'Markdown',
  example: '',
};

export function usePromptBuilder() {
  const [formData, setFormData] = useState({ ...INITIAL_FORM });
  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [optimizationNotes, setOptimizationNotes] = useState('');
  const [modelStrategy, setModelStrategy] = useState('');
  const [method, setMethod] = useState('');  // "llm" 或 "template_fallback"
  const [loading, setLoading] = useState(false);

  /** 更新表单字段 */
  const updateField = useCallback((field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }, []);

  /** 批量更新表单字段 */
  const updateFields = useCallback((fields) => {
    setFormData((prev) => ({ ...prev, ...fields }));
  }, []);

  /** 生成 Prompt */
  const handleGenerate = useCallback(async () => {
    if (!formData.role || !formData.task) {
      message.warning('请至少填写"角色"和"任务"字段');
      return;
    }

    setLoading(true);
    try {
      const result = await generatePrompt(formData);
      setGeneratedPrompt(result.generated_prompt);
      setOptimizationNotes(result.optimization_notes || '');
      setModelStrategy(result.model_strategy || '');
      setMethod(result.method || '');
      const methodLabel = result.method === 'llm' ? 'AI 智能生成' : '模板拼接';
      message.success(`Prompt 生成成功！(${methodLabel})`);
    } catch (err) {
      message.error(`生成失败: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [formData]);

  /** 自动补全 */
  const handleAutoComplete = useCallback(async () => {
    if (!formData.role && !formData.task) return;

    try {
      const result = await autoComplete(formData);
      const suggestions = result.suggestions || {};

      // 只在字段为空时才自动填充（支持自定义执行目标/角色下的智能补全）
      const updates = {};
      if (!formData.context && suggestions.context_suggestion) {
        updates.context = suggestions.context_suggestion;
      }
      if (!formData.task && suggestions.task_suggestion) {
        updates.task = suggestions.task_suggestion;
      }
      if (!formData.constraints && suggestions.constraint_suggestion) {
        updates.constraints = suggestions.constraint_suggestion;
      }

      if (Object.keys(updates).length > 0) {
        updateFields(updates);
        message.info('已自动补全建议内容');
      }
    } catch (err) {
      console.error('自动补全失败:', err);
    }
  }, [formData, updateFields]);

  /** 自动补全背景 Context（根据角色 role 补全） */
  const handleAutoCompleteContext = useCallback(async () => {
    if (!formData.role) {
      message.warning('请先填写"AI 扮演角色"字段');
      return;
    }
    try {
      const result = await autoComplete(formData);
      const suggestion = result.suggestions?.context_suggestion;
      if (suggestion) {
        updateField('context', suggestion);
        message.info('已根据角色智能补全背景');
      } else {
        message.info('未匹配到背景建议，请尝试调整角色描述');
      }
    } catch (err) {
      console.error('自动补全背景失败:', err);
    }
  }, [formData, updateField]);

  /** 自动补全规则 Constraints（根据任务 task 补全） */
  const handleAutoCompleteConstraints = useCallback(async () => {
    if (!formData.task) {
      message.warning('请先填写"任务 Task"字段');
      return;
    }
    try {
      const result = await autoComplete(formData);
      const suggestion = result.suggestions?.constraint_suggestion;
      if (suggestion) {
        updateField('constraints', suggestion);
        message.info('已根据任务智能补全规则');
      } else {
        message.info('未匹配到规则建议，请尝试调整任务描述');
      }
    } catch (err) {
      console.error('自动补全规则失败:', err);
    }
  }, [formData, updateField]);

  /** 重置表单 */
  const handleReset = useCallback(() => {
    setFormData({ ...INITIAL_FORM });
    setGeneratedPrompt('');
    setOptimizationNotes('');
    setModelStrategy('');
    setMethod('');
  }, []);

  return {
    formData,
    generatedPrompt,
    optimizationNotes,
    modelStrategy,
    method,
    loading,
    updateField,
    updateFields,
    handleGenerate,
    handleAutoComplete,
    handleAutoCompleteContext,
    handleAutoCompleteConstraints,
    handleReset,
  };
}
