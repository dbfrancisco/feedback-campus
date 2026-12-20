const messageService = require('../services/messageService');

async function list(req, res) {
  const mensagens = await messageService.listFeedbackMessages(req.params.id, req.user);
  return res.status(200).json({ mensagens });
}

async function create(req, res) {
  const mensagem = await messageService.createFeedbackMessage(req.params.id, req.body, req.user);
  return res.status(201).json({ mensagem });
}

module.exports = {
  create,
  list,
};
