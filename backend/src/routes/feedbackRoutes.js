const express = require('express');
const feedbackController = require('../controllers/feedbackController');
const messageController = require('../controllers/messageController');
const authenticateToken = require('../middlewares/authenticateToken');
const authorizeRole = require('../middlewares/authorizeRole');

const router = express.Router();
const authenticatedProfiles = [authenticateToken, authorizeRole('aluno', 'administrador')];

router.post('/', authenticatedProfiles, authorizeRole('aluno'), feedbackController.create);
router.get('/', authenticatedProfiles, feedbackController.list);
router.get('/:id/historico', authenticatedProfiles, feedbackController.getStatusHistory);
router.get('/:id/mensagens', authenticatedProfiles, messageController.list);
router.post('/:id/mensagens', authenticatedProfiles, messageController.create);
router.get('/:id', authenticatedProfiles, feedbackController.getById);
router.patch('/:id', authenticatedProfiles, authorizeRole('aluno'), feedbackController.update);
router.patch('/:id/status', authenticatedProfiles, authorizeRole('administrador'), feedbackController.updateStatus);
router.delete('/:id', authenticatedProfiles, feedbackController.archive);

module.exports = router;
