'use strict';

const db = require('../database');

const AREAS_INTERESSE = [
  'Projetos sociais',
  'Cursos profissionalizantes',
  'Atividades educativas',
  'Atividades infantis',
  'Melhor Idade',
  'Outros'
];

const UNIDADES = ['Unidade 01', 'Unidade 02', 'Unidade 03', 'Unidade 04', 'Unidade 05'];

const MENSAGEM_SUCESSO =
  'Recebemos sua inscrição! Obrigado pelo interesse em fazer parte dos nossos projetos. Nossa equipe entrará em contato.';

// Consulta parametrizada: os valores nunca são concatenados ao SQL.
const inserirInscricao = db.prepare(`
  INSERT INTO inscricoes
    (nome_completo, email, telefone, data_nascimento, area_interesse, unidade, mensagem, aceite_privacidade)
  VALUES
    (@nome_completo, @email, @telefone, @data_nascimento, @area_interesse, @unidade, @mensagem, @aceite_privacidade)
`);

/* ---------- Sanitização ---------- */

// Remove caracteres de controle, tags HTML e "<" / ">" soltos; normaliza espaços.
function limparLinha(valor) {
  if (typeof valor !== 'string') return '';
  return valor
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// Na mensagem, mantém quebras de linha, mas remove o restante dos controles.
function limparTexto(valor) {
  if (typeof valor !== 'string') return '';
  return valor
    .replace(/\r\n/g, '\n')
    .replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '')
    .replace(/<[^>]*>/g, '')
    .replace(/[<>]/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/* ---------- Validação ---------- */

const REGEX_NOME = /^\p{L}[\p{L}\s'.-]*$/u;
const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function dataValida(texto) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  const [ano, mes, dia] = texto.split('-').map(Number);
  const data = new Date(Date.UTC(ano, mes - 1, dia));
  const existe =
    data.getUTCFullYear() === ano && data.getUTCMonth() === mes - 1 && data.getUTCDate() === dia;
  return existe && ano >= 1900 && data.getTime() <= Date.now();
}

function formatarTelefone(digitos) {
  if (digitos.length === 11) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
  }
  return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
}

function validar(corpo) {
  const erros = {};
  const dados = {};
  const entrada = corpo && typeof corpo === 'object' ? corpo : {};

  // Nome
  const nome = limparLinha(entrada.nome_completo);
  if (!nome) {
    erros.nome_completo = 'Informe seu nome completo.';
  } else if (nome.length < 5 || nome.length > 120 || nome.split(' ').length < 2 || !REGEX_NOME.test(nome)) {
    erros.nome_completo = 'Informe nome e sobrenome, usando apenas letras.';
  }
  dados.nome_completo = nome;

  // E-mail
  const email = limparLinha(entrada.email).toLowerCase();
  if (!email) {
    erros.email = 'Informe seu e-mail.';
  } else if (email.length > 160 || !REGEX_EMAIL.test(email)) {
    erros.email = 'Informe um e-mail válido, como nome@exemplo.com.';
  }
  dados.email = email;

  // Telefone
  const digitos = String(entrada.telefone ?? '').replace(/\D/g, '');
  const ddd = Number(digitos.slice(0, 2));
  if (!digitos) {
    erros.telefone = 'Informe seu telefone ou WhatsApp.';
  } else if (
    (digitos.length !== 10 && digitos.length !== 11) ||
    ddd < 11 ||
    (digitos.length === 11 && digitos[2] !== '9')
  ) {
    erros.telefone = 'Informe um telefone válido com DDD, como (11) 91234-5678.';
  }
  dados.telefone = digitos.length === 10 || digitos.length === 11 ? formatarTelefone(digitos) : '';

  // Data de nascimento (opcional)
  const nascimento = limparLinha(entrada.data_nascimento);
  if (nascimento && !dataValida(nascimento)) {
    erros.data_nascimento = 'Informe uma data de nascimento válida.';
  }
  dados.data_nascimento = nascimento || null;

  // Área de interesse
  const area = limparLinha(entrada.area_interesse);
  if (!area) {
    erros.area_interesse = 'Escolha uma área de interesse.';
  } else if (!AREAS_INTERESSE.includes(area)) {
    erros.area_interesse = 'Escolha uma das áreas de interesse da lista.';
  }
  dados.area_interesse = area;

  // Unidade
  const unidade = limparLinha(entrada.unidade);
  if (!unidade) {
    erros.unidade = 'Escolha a unidade de preferência.';
  } else if (!UNIDADES.includes(unidade)) {
    erros.unidade = 'Escolha uma das unidades da lista.';
  }
  dados.unidade = unidade;

  // Mensagem (opcional)
  const mensagem = limparTexto(entrada.mensagem);
  if (mensagem.length > 1000) {
    erros.mensagem = 'A mensagem pode ter no máximo 1000 caracteres.';
  }
  dados.mensagem = mensagem || null;

  // Aceite da política de privacidade
  if (entrada.aceite_privacidade !== true) {
    erros.aceite_privacidade = 'Para continuar, concorde com a política de privacidade.';
  }
  dados.aceite_privacidade = 1;

  return { erros, dados };
}

/* ---------- Controller ---------- */

function criarInscricao(req, res) {
  const { erros, dados } = validar(req.body);

  if (Object.keys(erros).length > 0) {
    return res.status(400).json({
      sucesso: false,
      mensagem: 'Revise os campos destacados e tente novamente.',
      erros
    });
  }

  try {
    const resultado = inserirInscricao.run(dados);
    // Não devolve dados pessoais na resposta, apenas a confirmação.
    return res.status(201).json({
      sucesso: true,
      mensagem: MENSAGEM_SUCESSO,
      id: Number(resultado.lastInsertRowid)
    });
  } catch (erro) {
    console.error('Erro ao gravar inscrição:', erro.message);
    return res.status(500).json({
      sucesso: false,
      mensagem: 'Não foi possível registrar sua inscrição agora. Tente novamente em alguns minutos.'
    });
  }
}

module.exports = { criarInscricao, validar };
