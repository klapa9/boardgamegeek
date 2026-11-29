import { SessionBundle } from '@/lib/types';

export class ApiError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

export class ConfirmationRequired extends ApiError {}

function readableNetworkError(error: unknown) {
  if (error instanceof TypeError && error.message.toLowerCase().includes('fetch')) {
    return 'De server is tijdelijk niet bereikbaar. Controleer je verbinding en probeer opnieuw.';
  }
  return 'De server is tijdelijk niet bereikbaar. Probeer opnieuw.';
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {})
      },
      cache: 'no-store'
    });
  } catch (error) {
    throw new Error(readableNetworkError(error));
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = typeof data.error === 'string' ? data.error : `Er ging iets mis (${response.status}).`;
    if (response.status === 409 && data.confirmation_required === true) throw new ConfirmationRequired(message, response.status);
    throw new ApiError(message, response.status);
  }
  return data as T;
}

export async function loadSessionBundle(sessionId: string): Promise<SessionBundle> {
  return api<SessionBundle>(`/api/sessions/${sessionId}`);
}
