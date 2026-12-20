import { apiRequest } from './api';

function userPath(id) {
  return `/users/${encodeURIComponent(id)}`;
}

export function listUsers() {
  return apiRequest('/users');
}

export function getUser(id) {
  return apiRequest(userPath(id));
}

export function createUser(payload) {
  return apiRequest('/users', { method: 'POST', body: payload });
}

export function updateUser(id, payload) {
  return apiRequest(userPath(id), { method: 'PATCH', body: payload });
}

export function deactivateUser(id) {
  return apiRequest(userPath(id), { method: 'DELETE' });
}
