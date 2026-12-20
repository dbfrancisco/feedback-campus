const feedbackService = require('../services/feedbackService');

async function create(req, res) {
  const feedback = await feedbackService.createFeedback(req.body, req.user);
  return res.status(201).json({ feedback });
}

async function list(req, res) {
  const feedbacks = await feedbackService.listFeedbacks(req.user, req.query.arquivados);
  return res.status(200).json({ feedbacks });
}

async function getById(req, res) {
  const feedback = await feedbackService.findFeedbackById(req.user, req.params.id);
  if (!feedback) {
    return res.status(404).json({ message: 'Feedback não encontrado.' });
  }

  return res.status(200).json({ feedback });
}

async function getStatusHistory(req, res) {
  const historico = await feedbackService.listFeedbackStatusHistory(req.params.id, req.user);
  if (!historico) {
    return res.status(404).json({ message: 'Feedback não encontrado.' });
  }

  return res.status(200).json({ historico });
}

async function update(req, res) {
  const feedback = await feedbackService.updateFeedback(req.params.id, req.body, req.user);
  return res.status(200).json({ feedback });
}

async function archive(req, res) {
  const feedback = await feedbackService.archiveFeedback(req.params.id, req.user);
  return res.status(200).json({ feedback });
}

async function updateStatus(req, res) {
  const statusChange = await feedbackService.updateFeedbackStatus(req.params.id, req.body, req.user);
  return res.status(200).json(statusChange);
}

module.exports = {
  archive,
  create,
  getById,
  getStatusHistory,
  list,
  update,
  updateStatus,
};
