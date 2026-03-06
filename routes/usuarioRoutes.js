const express = require('express');
const router = e
xpress.Router();
const controller = require('../controllers/usuarioController');
router.post('/registrar', controller.registrar);
router.post('/login', controller.login);
module.exports = router;