'use strict';

const fs = require('fs');
const path = require('path');

const DB_DIR = path.join(__dirname, 'database');
const DB_FILE = path.join(DB_DIR, 'inscricoes.db');

// Garante que a pasta do banco exista antes de abrir o arquivo.
fs.mkdirSync(DB_DIR, { recursive: true });

let db;
try {
  const Database = require('better-sqlite3');
  db = new Database(DB_FILE);
} catch {
  // Fallback para o SQLite nativo do Node.js 22.5+ / 24+ caso better-sqlite3 não tenha binário para a versão do Node
  const { DatabaseSync } = require('node:sqlite');
  db = new DatabaseSync(DB_FILE);
}

// Criação automática da única tabela do projeto.
db.exec(`
  CREATE TABLE IF NOT EXISTS inscricoes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome_completo TEXT NOT NULL,
    email TEXT NOT NULL,
    telefone TEXT NOT NULL,
    data_nascimento TEXT,
    area_interesse TEXT NOT NULL,
    unidade TEXT NOT NULL,
    mensagem TEXT,
    aceite_privacidade INTEGER NOT NULL,
    data_inscricao DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

module.exports = db;
