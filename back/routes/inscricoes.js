'use strict';

const express = require('express');
const { criarInscricao } = require('../controllers/inscricoesController');

const router = express.Router();

// Único endpoint de inscrições: não existe rota pública para listar registros.
router.post('/', criarInscricao);

module.exports = router;
