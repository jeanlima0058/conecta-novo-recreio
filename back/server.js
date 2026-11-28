'use strict';

const path = require('path');
const express = require('express');
const inscricoesRoutes = require('./routes/inscricoes');

// Abre o banco e cria a tabela automaticamente na primeira execução.
require('./database');

const app = express();
const PORT = process.env.PORT || 3000;
const FRONT_DIR = path.join(__dirname, '..', 'front');

app.disable('x-powered-by');

// Cabeçalhos básicos de segurança.
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "style-src 'self' https://fonts.googleapis.com",
      "font-src https://fonts.gstatic.com",
      "img-src 'self' data:",
      "form-action 'self'",
      "frame-ancestors 'none'"
    ].join('; ')
  );
  next();
});

app.use(express.json({ limit: '10kb' }));

/* ---------- API ---------- */
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', horario: new Date().toISOString() });
});

app.use('/api/inscricoes', inscricoesRoutes);

// Qualquer outra rota /api responde em JSON.
app.use('/api', (req, res) => {
  res.status(404).json({ sucesso: false, mensagem: 'Rota não encontrada.' });
});

/* ---------- Frontend estático ---------- */
app.use(express.static(FRONT_DIR));

/* ---------- Tratamento de erros ---------- */
app.use((erro, req, res, next) => {
  if (erro.type === 'entity.parse.failed') {
    return res.status(400).json({ sucesso: false, mensagem: 'Os dados enviados não são um JSON válido.' });
  }
  if (erro.type === 'entity.too.large') {
    return res.status(413).json({ sucesso: false, mensagem: 'Os dados enviados são grandes demais.' });
  }
  console.error('Erro inesperado:', erro.message);
  res.status(500).json({ sucesso: false, mensagem: 'Erro interno do servidor.' });
});

app.listen(PORT, () => {
  console.log(`Conecta Novo Recreio rodando em http://localhost:${PORT}`);
});
