import { reactive } from 'vue';
import { apiRequest, clearAuthToken, getAuthToken, setAuthToken } from './api';

export const authSession = reactive({
  user: null,
  error: '',
  initialized: false,
  loading: false,
});

let sessionRequest;

export function registerStudent(payload) {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: payload,
  });
}

export async function login(payload) {
  try {
    const result = await apiRequest('/auth/login', {
      method: 'POST',
      body: payload,
    });

    if (!result || typeof result.token !== 'string' || result.token.length === 0) {
      throw new Error('A resposta de login não contém um token válido.');
    }

    setAuthToken(result.token);
    authSession.user = null;
    authSession.error = '';
    authSession.initialized = false;
    return result;
  } catch (error) {
    clearAuthToken();
    authSession.user = null;
    authSession.error = '';
    authSession.initialized = true;
    throw error;
  }
}

export function getCurrentUser() {
  return apiRequest('/auth/me');
}

async function fetchCurrentUser() {
  authSession.loading = true;
  try {
    const result = await getCurrentUser();
    if (!result || !result.user || !['aluno', 'administrador'].includes(result.user.perfil)) {
      throw new Error('A resposta da sessão não contém um usuário válido.');
    }

    authSession.user = result.user;
    authSession.error = '';
    authSession.initialized = true;
    return result.user;
  } catch (error) {
    authSession.user = null;
    if (error.status === 401) {
      logout();
      return null;
    }

    authSession.error = 'Não foi possível verificar a sessão. Tente novamente.';
    authSession.initialized = true;
    throw error;
  } finally {
    authSession.loading = false;
  }
}

export function initializeSession() {
  if (authSession.initialized) {
    return Promise.resolve(authSession.user);
  }

  if (!getAuthToken()) {
    authSession.user = null;
    authSession.error = '';
    authSession.initialized = true;
    authSession.loading = false;
    return Promise.resolve(null);
  }

  if (!sessionRequest) {
    sessionRequest = fetchCurrentUser().finally(() => {
      sessionRequest = undefined;
    });
  }

  return sessionRequest;
}

export function refreshCurrentUser() {
  authSession.initialized = false;
  if (!getAuthToken()) {
    authSession.user = null;
    authSession.error = '';
    authSession.initialized = true;
    authSession.loading = false;
    return Promise.resolve(null);
  }

  if (!sessionRequest) {
    sessionRequest = fetchCurrentUser().finally(() => {
      sessionRequest = undefined;
    });
  }

  return sessionRequest;
}

export function logout() {
  clearAuthToken();
  authSession.user = null;
  authSession.error = '';
  authSession.initialized = true;
  authSession.loading = false;
}
