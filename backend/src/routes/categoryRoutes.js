const express = require('express');
const categoryController = require('../controllers/categoryController');
const authenticateToken = require('../middlewares/authenticateToken');
const authorizeRole = require('../middlewares/authorizeRole');

const router = express.Router();
const administratorOnly = [authenticateToken, authorizeRole('administrador')];

router.get('/', categoryController.list);
router.get('/:id', categoryController.getById);
router.post('/', administratorOnly, categoryController.create);
router.patch('/:id', administratorOnly, categoryController.update);
router.delete('/:id', administratorOnly, categoryController.deactivate);

module.exports = router;
