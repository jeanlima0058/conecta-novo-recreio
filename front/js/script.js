(function () {
  'use strict';

  /* =====================================================
     Menu responsivo
     ===================================================== */
  var botaoMenu = document.querySelector('.menu-toggle');
  var menu = document.getElementById('menu-principal');

  function definirMenu(aberto) {
    if (!botaoMenu || !menu) return;
    botaoMenu.setAttribute('aria-expanded', String(aberto));
    botaoMenu.querySelector('.sr-only').textContent = aberto ? 'Fechar menu' : 'Abrir menu';
    menu.classList.toggle('is-open', aberto);
  }

  if (botaoMenu && menu) {
    botaoMenu.addEventListener('click', function () {
      definirMenu(botaoMenu.getAttribute('aria-expanded') !== 'true');
    });

    // Fecha o menu ao escolher um link.
    menu.addEventListener('click', function (evento) {
      if (evento.target.closest('a')) definirMenu(false);
    });

    // Fecha com a tecla Esc.
    document.addEventListener('keydown', function (evento) {
      if (evento.key === 'Escape' && botaoMenu.getAttribute('aria-expanded') === 'true') {
        definirMenu(false);
        botaoMenu.focus();
      }
    });
  }

  /* =====================================================
     Rodapé: ano atual
     ===================================================== */
  var ano = document.getElementById('ano');
  if (ano) ano.textContent = String(new Date().getFullYear());

  /* =====================================================
     Política de privacidade (diálogo)
     ===================================================== */
  var dialogo = document.getElementById('dialogo-privacidade');
  var abrirPrivacidade = document.getElementById('abrir-privacidade');
  var fecharPrivacidade = document.getElementById('fechar-privacidade');

  if (dialogo && abrirPrivacidade && fecharPrivacidade) {
    abrirPrivacidade.addEventListener('click', function () {
      if (typeof dialogo.showModal === 'function') dialogo.showModal();
      else dialogo.setAttribute('open', '');
    });
    fecharPrivacidade.addEventListener('click', function () {
      if (typeof dialogo.close === 'function') dialogo.close();
      else dialogo.removeAttribute('open');
    });
    // Clique no fundo escurecido também fecha.
    dialogo.addEventListener('click', function (evento) {
      if (evento.target === dialogo && typeof dialogo.close === 'function') dialogo.close();
    });
  }

  /* =====================================================
     Formulário de inscrição
     ===================================================== */
  var form = document.getElementById('form-inscricao');
  if (!form) return;

  var botaoEnviar = document.getElementById('botao-enviar');
  var alerta = document.getElementById('form-alerta');
  var blocoSucesso = document.getElementById('sucesso');
  var textoSucesso = document.getElementById('sucesso-texto');
  var botaoNova = document.getElementById('nova-inscricao');
  var campoTelefone = document.getElementById('telefone');
  var campoNascimento = document.getElementById('data_nascimento');
  var enviando = false;

  var CAMPOS = [
    'nome_completo',
    'email',
    'telefone',
    'data_nascimento',
    'area_interesse',
    'unidade',
    'mensagem',
    'aceite_privacidade'
  ];

  var REGEX_NOME = /^[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ\s'.-]*$/;
  var REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  // Impede datas futuras no seletor de data.
  if (campoNascimento) {
    var hoje = new Date();
    var mes = String(hoje.getMonth() + 1).padStart(2, '0');
    var dia = String(hoje.getDate()).padStart(2, '0');
    campoNascimento.max = hoje.getFullYear() + '-' + mes + '-' + dia;
  }

  /* ---------- Máscara de telefone ---------- */
  function mascararTelefone(valor) {
    var d = valor.replace(/\D/g, '').slice(0, 11);
    if (!d) return '';
    if (d.length <= 2) return '(' + d;
    if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
    if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
    return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
  }

  campoTelefone.addEventListener('input', function () {
    campoTelefone.value = mascararTelefone(campoTelefone.value);
  });

  /* ---------- Mensagens de erro ---------- */
  function campo(nome) {
    return document.getElementById(nome);
  }

  function mostrarErro(nome, mensagem) {
    var el = campo(nome);
    var erro = document.getElementById('erro-' + nome);
    if (!el || !erro) return;
    erro.textContent = mensagem;
    el.setAttribute('aria-invalid', 'true');
  }

  function limparErro(nome) {
    var el = campo(nome);
    var erro = document.getElementById('erro-' + nome);
    if (!el || !erro) return;
    erro.textContent = '';
    el.removeAttribute('aria-invalid');
  }

  function limparTudo() {
    CAMPOS.forEach(limparErro);
    alerta.hidden = true;
    alerta.textContent = '';
  }

  /* ---------- Validação ---------- */
  function validarCampo(nome) {
    var el = campo(nome);
    var valor = el.type === 'checkbox' ? el.checked : el.value.trim();

    switch (nome) {
      case 'nome_completo': {
        var limpo = String(valor).replace(/\s+/g, ' ');
        if (!limpo) return 'Informe seu nome completo.';
        if (limpo.length < 5 || limpo.split(' ').length < 2 || !REGEX_NOME.test(limpo)) {
          return 'Informe nome e sobrenome, usando apenas letras.';
        }
        return '';
      }
      case 'email':
        if (!valor) return 'Informe seu e-mail.';
        if (!REGEX_EMAIL.test(valor)) return 'Informe um e-mail válido, como nome@exemplo.com.';
        return '';
      case 'telefone': {
        var digitos = String(valor).replace(/\D/g, '');
        if (!digitos) return 'Informe seu telefone ou WhatsApp.';
        if (
          (digitos.length !== 10 && digitos.length !== 11) ||
          Number(digitos.slice(0, 2)) < 11 ||
          (digitos.length === 11 && digitos.charAt(2) !== '9')
        ) {
          return 'Informe um telefone válido com DDD, como (11) 91234-5678.';
        }
        return '';
      }
      case 'data_nascimento': {
        if (!valor) return '';
        var data = new Date(valor + 'T00:00:00');
        if (isNaN(data.getTime()) || data > new Date() || data.getFullYear() < 1900) {
          return 'Informe uma data de nascimento válida.';
        }
        return '';
      }
      case 'area_interesse':
        return valor ? '' : 'Escolha uma área de interesse.';
      case 'unidade':
        return valor ? '' : 'Escolha a unidade de preferência.';
      case 'mensagem':
        return String(valor).length > 1000 ? 'A mensagem pode ter no máximo 1000 caracteres.' : '';
      case 'aceite_privacidade':
        return valor ? '' : 'Para continuar, concorde com a política de privacidade.';
      default:
        return '';
    }
  }

  function validarFormulario() {
    var primeiroComErro = null;
    CAMPOS.forEach(function (nome) {
      var mensagem = validarCampo(nome);
      if (mensagem) {
        mostrarErro(nome, mensagem);
        if (!primeiroComErro) primeiroComErro = campo(nome);
      } else {
        limparErro(nome);
      }
    });
    if (primeiroComErro) primeiroComErro.focus();
    return !primeiroComErro;
  }

  // Valida ao sair do campo e limpa o erro enquanto a pessoa corrige.
  CAMPOS.forEach(function (nome) {
    var el = campo(nome);
    el.addEventListener('blur', function () {
      var mensagem = validarCampo(nome);
      if (mensagem) mostrarErro(nome, mensagem);
      else limparErro(nome);
    });
    el.addEventListener(el.tagName === 'SELECT' || el.type === 'checkbox' ? 'change' : 'input', function () {
      if (el.getAttribute('aria-invalid') === 'true' && !validarCampo(nome)) limparErro(nome);
    });
  });

  /* ---------- Envio ---------- */
  function definirEnviando(valor) {
    enviando = valor;
    botaoEnviar.disabled = valor;
    botaoEnviar.textContent = valor ? 'Enviando...' : 'Enviar inscrição';
    form.setAttribute('aria-busy', String(valor));
  }

  function mostrarAlerta(mensagem) {
    alerta.textContent = mensagem;
    alerta.hidden = false;
  }

  function coletarDados() {
    return {
      nome_completo: campo('nome_completo').value.trim(),
      email: campo('email').value.trim(),
      telefone: campo('telefone').value.trim(),
      data_nascimento: campo('data_nascimento').value,
      area_interesse: campo('area_interesse').value,
      unidade: campo('unidade').value,
      mensagem: campo('mensagem').value.trim(),
      aceite_privacidade: campo('aceite_privacidade').checked
    };
  }

  form.addEventListener('submit', function (evento) {
    evento.preventDefault();

    // Bloqueia cliques repetidos enquanto a requisição está em andamento.
    if (enviando) return;

    limparTudo();
    if (!validarFormulario()) return;

    definirEnviando(true);

    fetch('/api/inscricoes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(coletarDados())
    })
      .then(function (resposta) {
        return resposta
          .json()
          .catch(function () {
            return {};
          })
          .then(function (dados) {
            return { ok: resposta.ok, status: resposta.status, dados: dados };
          });
      })
      .then(function (resultado) {
        if (resultado.ok && resultado.dados.sucesso) {
          // Sucesso só aparece depois da confirmação do servidor.
          form.reset();
          form.hidden = true;
          textoSucesso.textContent = resultado.dados.mensagem;
          blocoSucesso.hidden = false;
          blocoSucesso.focus();
          return;
        }

        if (resultado.status === 400 && resultado.dados.erros) {
          var primeiro = null;
          Object.keys(resultado.dados.erros).forEach(function (nome) {
            mostrarErro(nome, resultado.dados.erros[nome]);
            if (!primeiro && campo(nome)) primeiro = campo(nome);
          });
          if (primeiro) primeiro.focus();
          return;
        }

        mostrarAlerta(
          resultado.dados.mensagem || 'Não foi possível enviar sua inscrição agora. Tente novamente em alguns minutos.'
        );
      })
      .catch(function () {
        mostrarAlerta('Não foi possível conectar ao servidor. Verifique sua internet e tente novamente.');
      })
      .then(function () {
        definirEnviando(false);
      });
  });

  botaoNova.addEventListener('click', function () {
    blocoSucesso.hidden = true;
    form.hidden = false;
    limparTudo();
    campo('nome_completo').focus();
  });
})();
