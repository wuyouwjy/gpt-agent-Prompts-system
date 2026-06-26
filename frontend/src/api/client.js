/** Axios 实例 — 统一请求配置 */
import axios from 'axios';

const apiClient = axios.create({
  baseURL: '/api',
  timeout: 120000,  // 2分钟超时（LLM 生成需要时间）
  headers: {
    'Content-Type': 'application/json',
  },
});

// 响应拦截器 — 统一错误处理
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.detail || error.message || '请求失败';
    console.error('[API Error]', message);
    return Promise.reject(new Error(message));
  }
);

export default apiClient;
