import { apiRequest } from './api';

function categoryPath(id) {
  return `/categories/${encodeURIComponent(id)}`;
}

export function listCategories() {
  return apiRequest('/categories');
}

export function getCategory(id) {
  return apiRequest(categoryPath(id));
}

export function createCategory(payload) {
  return apiRequest('/categories', { method: 'POST', body: payload });
}

export function updateCategory(id, payload) {
  return apiRequest(categoryPath(id), { method: 'PATCH', body: payload });
}

export function deactivateCategory(id) {
  return apiRequest(categoryPath(id), { method: 'DELETE' });
}
