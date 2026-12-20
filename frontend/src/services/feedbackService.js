import { apiRequest } from './api';

function feedbackPath(id) {
  return `/feedbacks/${encodeURIComponent(id)}`;
}

export function listFeedbacks({ archived, perfil } = {}) {
  const query = new URLSearchParams();
  if (perfil === 'administrador' && archived !== undefined) {
    query.set('arquivados', String(archived));
  }

  const suffix = query.toString();
  return apiRequest(`/feedbacks${suffix ? `?${suffix}` : ''}`);
}

export function getFeedback(id) {
  return apiRequest(feedbackPath(id));
}

export function createFeedback(payload) {
  return apiRequest('/feedbacks', { method: 'POST', body: payload });
}

export function updateFeedback(id, payload) {
  return apiRequest(feedbackPath(id), { method: 'PATCH', body: payload });
}

export function archiveFeedback(id) {
  return apiRequest(feedbackPath(id), { method: 'DELETE' });
}

export function updateFeedbackStatus(id, payload) {
  return apiRequest(`${feedbackPath(id)}/status`, { method: 'PATCH', body: payload });
}

export function getFeedbackHistory(id) {
  return apiRequest(`${feedbackPath(id)}/historico`);
}

export function listFeedbackMessages(id) {
  return apiRequest(`${feedbackPath(id)}/mensagens`);
}

export function sendFeedbackMessage(id, payload) {
  return apiRequest(`${feedbackPath(id)}/mensagens`, { method: 'POST', body: payload });
}
