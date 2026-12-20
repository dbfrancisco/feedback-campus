const AUTH_TOKEN_KEY = 'feedback-campus-token';

export function getAuthToken() {
  return window.sessionStorage.getItem(AUTH_TOKEN_KEY);
}

export function setAuthToken(token) {
  if (typeof token !== 'string' || token.length === 0) {
    throw new TypeError('O token de autenticação deve ser um texto não vazio.');
  }

  window.sessionStorage.setItem(AUTH_TOKEN_KEY, token);
}

export function clearAuthToken() {
  window.sessionStorage.removeItem(AUTH_TOKEN_KEY);
}

export async function apiRequest(path, options = {}) {
  if (typeof path !== 'string' || !path.startsWith('/')) {
    throw new TypeError('O caminho da API deve iniciar com /.');
  }

  const { body, headers: providedHeaders, ...fetchOptions } = options;
  const headers = new Headers(providedHeaders);
  headers.set('Accept', 'application/json');

  if (body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }

  const token = getAuthToken();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`/api${path}`, {
    ...fetchOptions,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

  let responseBody = null;
  if (response.status !== 204) {
    const contentType = response.headers.get('content-type') || '';
    const responseText = await response.text();
    if (responseText.trim() !== '') {
      responseBody = contentType.includes('application/json')
        ? JSON.parse(responseText)
        : responseText;
    }
  }

  if (!response.ok) {
    if (response.status === 401 && token && !path.startsWith('/auth/')) {
      window.dispatchEvent(new Event('feedback-campus:unauthorized'));
    }

    const message =
      responseBody &&
      typeof responseBody === 'object' &&
      typeof responseBody.message === 'string'
        ? responseBody.message
        : `A API respondeu com HTTP ${response.status}.`;
    const error = new Error(message);
    error.status = response.status;
    error.data = responseBody;
    throw error;
  }

  return responseBody;
}
