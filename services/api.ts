import axios from 'axios';

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

let csrfToken: string | null = null;
let csrfRequest: Promise<string> | null = null;

async function obterCsrf(): Promise<string> {
  if (csrfToken) return csrfToken;
  csrfRequest ??= axios.get(`${api.defaults.baseURL}/auth/csrf`, { withCredentials: true })
      .then((response) => {
        const token = response.headers['x-xsrf-token'];
        if (!token) throw new Error('A API não forneceu o token CSRF.');
        csrfToken = token;
        return token;
      }).finally(() => { csrfRequest = null; });
  return csrfRequest;
}

// Interceptor para injetar o Access Token JWT (Bearer) em todas as requisições
api.interceptors.request.use(async (config) => {
  if (['post', 'put', 'patch', 'delete'].includes(config.method?.toLowerCase() || '')) {
    config.headers['X-XSRF-TOKEN'] = await obterCsrf();
  }
  if (config.headers.Authorization) {
    return config;
  }

  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else if (token) {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

function limparSessao() {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  localStorage.removeItem('usuario_logado');
  if (window.location.pathname !== '/login') {
    window.location.href = '/login';
  }
}

// Interceptor para auto-renovação de token (Refresh Token) em respostas 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status !== 401 || !originalRequest || originalRequest._retry ||
        originalRequest.url?.includes('/login') || originalRequest.url?.includes('/auth/refresh') ||
        typeof window === 'undefined') {
      throw error;
    }

    const refreshToken = localStorage.getItem('refresh_token');
    if (!refreshToken) {
      limparSessao();
      throw error;
    }

    if (isRefreshing) {
      const token = await new Promise<string>((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      });
      originalRequest.headers.Authorization = `Bearer ${token}`;
      return api(originalRequest);
    }

    originalRequest._retry = true;
    isRefreshing = true;
    try {
      const { data } = await api.post('/auth/refresh', { refresh_token: refreshToken });
      localStorage.setItem('access_token', data.access_token);
      if (data.refresh_token) {
        localStorage.setItem('refresh_token', data.refresh_token);
      }
      originalRequest.headers.Authorization = `Bearer ${data.access_token}`;
      processQueue(null, data.access_token);
      return api(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError, null);
      limparSessao();
      throw refreshError;
    } finally {
      isRefreshing = false;
    }
  }
);
