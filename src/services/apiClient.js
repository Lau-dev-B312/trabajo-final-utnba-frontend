const API_URL = (import.meta.env.VITE_APP_URL_BACKEND || 'http://localhost:8080').replace(/\/+$/, '');

export async function apiRequest(endpoint, { method = 'GET', body, auth = true } = {}) {
  const headers = {};

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (auth) {
    const token = localStorage.getItem('auth_token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  let responseBody;
  try {
    responseBody = await response.json();
  } catch {
    throw new Error('No se pudo interpretar la respuesta del servidor');
  }

  if (response.status === 401 && auth) {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    window.location.href = '/login';
    throw new Error(responseBody?.message || 'Tu sesion expiro, volve a iniciar sesion');
  }

  if (!response.ok || !responseBody.ok) {
    throw new Error(responseBody?.message || 'Ocurrio un error al procesar la solicitud');
  }

  return responseBody;
}

