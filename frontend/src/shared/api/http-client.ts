export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export type UnauthorizedHandler = () => void;

let onUnauthorized: UnauthorizedHandler | null = null;

export function registerUnauthorizedHandler(handler: UnauthorizedHandler): void {
  onUnauthorized = handler;
}

const STORAGE_KEY = 'citas_hospital_sesion';
const API_BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '');

export function getStoredToken(): string | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { accessToken?: string };
    return parsed.accessToken ?? null;
  } catch {
    return null;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);

  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const url = path.startsWith('http') ? path : `${API_BASE_URL}${path}`;
  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    onUnauthorized?.();
    throw new ApiError(401, 'Tu sesión ha expirado o no es válida. Inicia sesión nuevamente.');
  }

  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!response.ok) {
    const errBody = data as { message?: string | string[]; error?: string } | null;
    const rawMessage = Array.isArray(errBody?.message)
      ? errBody.message.join('. ')
      : errBody?.message;

    const fallbackByStatus: Record<number, string> = {
      403: 'No tienes permisos para realizar esta acción.',
      404: 'No se encontró el recurso solicitado.',
      409: 'El horario acaba de ser ocupado por otro usuario. Selecciona otro cupo.',
      422: 'La operación incumple una regla de negocio.',
    };

    throw new ApiError(
      response.status,
      rawMessage ?? fallbackByStatus[response.status] ?? `Error HTTP ${response.status}`,
      errBody?.error,
    );
  }

  return data as T;
}
