const express = require('express');
const router = express.Router();

const controller = require('../controllers/contatoController');
const auth = require('../middleware/authMiddleware');

// Aplica o middleware de autenticação para TODAS as rotas abaixo
router.use(auth);

// Rotas do CRUD de contatos
router.get('/', controller.listar);
router.get('/:id', controller.buscarPorId);
router.post('/', controller.criar);
router.put('/:id', controller.atualizar);
router.delete('/:id', controller.deletar);

module.exports = router;