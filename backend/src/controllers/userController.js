const authService = require('../services/authService');

async function list(req, res) {
  const users = await authService.listUsers(req.user);
  return res.status(200).json({ users });
}

async function getById(req, res) {
  const user = await authService.findUserById(req.params.id, req.user);
  if (!user) {
    return res.status(404).json({ message: 'Usuário não encontrado.' });
  }

  return res.status(200).json({ user });
}

async function create(req, res) {
  const user = await authService.createManagedUser(req.body, req.user);
  return res.status(201).json({ user });
}

async function update(req, res) {
  const user = await authService.updateManagedUser(req.params.id, req.body, req.user);
  return res.status(200).json({ user });
}

async function deactivate(req, res) {
  const user = await authService.deactivateManagedUser(req.params.id, req.user);
  return res.status(200).json({ user });
}

module.exports = {
  create,
  deactivate,
  getById,
  list,
  update,
};
