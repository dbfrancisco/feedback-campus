const express = require('express');
const userController = require('../controllers/userController');
const authenticateToken = require('../middlewares/authenticateToken');
const authorizeRole = require('../middlewares/authorizeRole');

const router = express.Router();
const administratorOnly = [authenticateToken, authorizeRole('administrador')];

router.get('/', administratorOnly, userController.list);
router.get('/:id', administratorOnly, userController.getById);
router.post('/', administratorOnly, userController.create);
router.patch('/:id', administratorOnly, userController.update);
router.delete('/:id', administratorOnly, userController.deactivate);

module.exports = router;
