const categoryService = require('../services/categoryService');

async function list(req, res) {
  const categories = await categoryService.listActiveCategories();
  return res.status(200).json({ categories });
}

async function getById(req, res) {
  const category = await categoryService.findActiveCategoryById(req.params.id);
  if (!category) {
    return res.status(404).json({ message: 'Categoria não encontrada.' });
  }

  return res.status(200).json({ category });
}

async function create(req, res) {
  const category = await categoryService.createCategory(req.body);
  return res.status(201).json({ category });
}

async function update(req, res) {
  const category = await categoryService.updateCategory(req.params.id, req.body);
  return res.status(200).json({ category });
}

async function deactivate(req, res) {
  const category = await categoryService.deactivateCategory(req.params.id);
  return res.status(200).json({ category });
}

module.exports = {
  create,
  deactivate,
  getById,
  list,
  update,
};
