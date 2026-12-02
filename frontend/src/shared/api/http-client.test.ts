import { describe, it, expect, vi, beforeEach } from 'vitest';
import { apiRequest, ApiError, registerUnauthorizedHandler } from './http-client';

describe('http-client', () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.restoreAllMocks();
  });

  it('adjunta token Bearer si hay sesión almacenada', async () => {
    sessionStorage.setItem(
      'citas_hospital_sesion',
      JSON.stringify({ accessToken: 'tok-123' }),
    );
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    const res = await apiRequest<{ ok: boolean }>('/api/v1/medicos');
    expect(res.ok).toBe(true);

    const headers = fetchMock.mock.calls[0][1]?.headers as Headers;
    expect(headers.get('Authorization')).toBe('Bearer tok-123');
  });

  it('invoca onUnauthorized y lanza ApiError 401 cuando el backend responde 401', async () => {
    const handler = vi.fn();
    registerUnauthorizedHandler(handler);
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('', { status: 401 }));

    await expect(apiRequest('/api/v1/citas/mias')).rejects.toMatchObject({
      status: 401,
    });
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('mapea 409 Conflict con mensaje amigable de concurrencia', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({}), { status: 409 }),
    );

    try {
      await apiRequest('/api/v1/citas', { method: 'POST', body: '{}' });
      expect.unreachable('Debió lanzar ApiError');
    } catch (err) {
      expect(err).toBeInstanceOf(ApiError);
      expect((err as ApiError).status).toBe(409);
      expect((err as ApiError).message).toContain('ocupado');
    }
  });
});
