import axios, { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { api } from './api';

describe('interceptadores de autenticacao', () => {
  const adapterOriginal = api.defaults.adapter;

  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(axios, 'get').mockResolvedValue({ headers: { 'x-xsrf-token': 'csrf-teste' } });
  });

  afterEach(() => {
    api.defaults.adapter = adapterOriginal;
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('renova a sessao apos 401 e repete a requisicao com o novo token', async () => {
    localStorage.setItem('access_token', 'antigo');
    localStorage.setItem('refresh_token', 'refresh-antigo');
    const requests: Array<{ url?: string; authorization?: string; csrf?: string }> = [];
    api.defaults.adapter = async (config: InternalAxiosRequestConfig) => {
      requests.push({ url: config.url, authorization: config.headers.Authorization as string, csrf: config.headers['X-XSRF-TOKEN'] as string });
      const response: AxiosResponse = { config, status: 200, statusText: 'OK', headers: {}, data: {} };
      if (config.url === '/auth/refresh') {
        response.data = { access_token: 'novo', refresh_token: 'refresh-novo' };
      } else if (config.headers.Authorization === 'Bearer antigo') {
        response.status = 401;
        throw new AxiosError('Unauthorized', 'ERR_BAD_REQUEST', config, undefined, response);
      } else {
        response.data = { sucesso: true };
      }
      return response;
    };

    const response = await api.get('/categorias');

    expect(response.data).toEqual({ sucesso: true });
    expect(requests.map((request) => request.url)).toEqual(['/categorias', '/auth/refresh', '/categorias']);
    expect(requests[1].csrf).toBe('csrf-teste');
    expect(requests[2].authorization).toBe('Bearer novo');
    expect(localStorage.getItem('refresh_token')).toBe('refresh-novo');
  });
});

