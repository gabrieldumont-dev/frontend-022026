const API_URL = (import.meta.env.VITE_API_URL || 'https://backend-ti202602.vercel.app').replace(/\/$/, '');
console.log(API_URL)
export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function getApiUrl() {
  return API_URL;
}

export async function apiRequest(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        Accept: 'application/json',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError('Não foi possível conectar ao servidor. Tente novamente.');
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(data?.msg || data?.message || 'Não foi possível concluir a solicitação.', response.status);
  }
  if (data?.error) throw new ApiError(data.msg || 'Ocorreu um erro na solicitação.', response.status);
  return data;
}
