/** Prompt 模板 CRUD API */
import apiClient from './client';

/** 获取模板列表 */
export function getTemplates(params = {}) {
  return apiClient.get('/templates', { params });
}

/** 获取模板分类列表 */
export function getCategories() {
  return apiClient.get('/templates/categories');
}

/** 获取单个模板 */
export function getTemplate(id) {
  return apiClient.get(`/templates/${id}`);
}

/** 创建模板 */
export function createTemplate(data) {
  return apiClient.post('/templates', data);
}

/** 更新模板 */
export function updateTemplate(id, data) {
  return apiClient.put(`/templates/${id}`, data);
}

/** 删除模板 */
export function deleteTemplate(id) {
  return apiClient.delete(`/templates/${id}`);
}

/** 复制模板 */
export function copyTemplate(id) {
  return apiClient.post(`/templates/${id}/copy`);
}
