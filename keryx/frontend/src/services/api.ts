import axios from 'axios';
import { MockService } from './mockService';

const isGitHubPages =
  typeof window !== 'undefined' &&
  (window.location.hostname.endsWith('github.io') ||
    window.location.hostname === 'localhost' && import.meta.env.VITE_USE_MOCK === 'true');

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3301/api',
});

api.interceptors.request.use(async (config) => {
  const token = localStorage.getItem('keryx_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Se estiver explicitamente rodando no GitHub Pages (sem backend), atende com mock imediatamente
  if (isGitHubPages) {
    const method = config.method || 'GET';
    const mockRes = MockService.handle(config.url || '', method, config.data);
    config.adapter = async () => ({
      data: mockRes.data,
      status: mockRes.status,
      statusText: 'OK',
      headers: {},
      config,
    });
  }

  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    // Se a chamada de rede falhar porque o backend não está ativo, faz fallback para Mock
    if (!err.response && err.config) {
      const method = err.config.method || 'GET';
      const mockRes = MockService.handle(err.config.url || '', method, err.config.data);
      return {
        data: mockRes.data,
        status: mockRes.status,
        statusText: 'OK (Mock Fallback)',
        headers: {},
        config: err.config,
      };
    }

    const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
    if (
      err.response?.status === 401 &&
      !currentUrl.includes('/pedido/') &&
      !currentUrl.includes('/login')
    ) {
      localStorage.removeItem('keryx_token');
      localStorage.removeItem('keryx_user');
      localStorage.removeItem('keryx_loja');
      window.location.href = '#/login';
    }
    return Promise.reject(err);
  },
);

export default api;
