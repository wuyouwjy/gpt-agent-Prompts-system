/** 历史记录 API */
import apiClient from './client';

/** 获取历史记录列表 */
export function getHistories(params = {}) {
  return apiClient.get('/history', { params });
}

/** 获取单条历史记录 */
export function getHistory(id) {
  return apiClient.get(`/history/${id}`);
}

/** 删除历史记录 */
export function deleteHistory(id) {
  return apiClient.delete(`/history/${id}`);
}
