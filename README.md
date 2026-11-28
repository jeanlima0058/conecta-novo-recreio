# Conecta Novo Recreio — MVP institucional

Site institucional (landing page) do **Clube de Mães Novo Recreio**, em Guarulhos - SP.
Apresenta a instituição, os projetos sociais e as cinco unidades, e tem um formulário de
inscrição que **grava os dados de verdade** em um banco SQLite.

- **Frontend:** HTML5, CSS3 e JavaScript puro (sem frameworks).
- **Backend:** Node.js + Express (API simples).
- **Banco de dados:** SQLite, em um único arquivo, criado automaticamente.

## Estrutura

```
conecta-novo-recreio/
├── front/
│   ├── index.html
│   ├── css/style.css
│   ├── js/script.js
│   └── assets/images/          ← ilustrações (SVG); troque por fotos reais
├── back/
│   ├── server.js               ← servidor Express (também serve o front)
│   ├── database.js             ← abre o SQLite e cria a tabela
│   ├── routes/inscricoes.js
│   ├── controllers/inscricoesController.js
│   ├── database/inscricoes.db  ← criado na primeira execução
│   └── package.json
├── .gitignore
└── README.md
```

## Como instalar e executar

Requisito: [Node.js](https://nodejs.org/) 18 ou superior (versão LTS recomendada).

```bash
cd back
npm install
npm start
```

Abra **http://localhost:3000** no navegador. O próprio Express entrega o site
(pasta `front/`) e a API, então não é preciso configurar mais nada.

Para usar outra porta: `PORT=8080 npm start` (Linux/macOS) ou
`set PORT=8080 && npm start` (Windows, cmd).

> **Sobre o XAMPP:** o SQLite não precisa de XAMPP nem de servidor de banco.
> O arquivo `back/database/inscricoes.db` é criado sozinho. O Apache/MySQL do XAMPP
> pode ficar desligado para este projeto.

## API

| Método | Rota               | Descrição                                   |
|--------|--------------------|---------------------------------------------|
| GET    | `/api/health`      | Verifica se a API está funcionando          |
| POST   | `/api/inscricoes`  | Recebe e grava uma inscrição (JSON)         |

Exemplo de envio:

```bash
curl -X POST http://localhost:3000/api/inscricoes \
  -H "Content-Type: application/json" \
  -d '{"nome_completo":"Maria da Silva","email":"maria@exemplo.com","telefone":"(11) 91234-5678","area_interesse":"Melhor Idade","unidade":"Unidade 01","aceite_privacidade":true}'
```

Respostas: `201` (gravado), `400` (campos inválidos, com o detalhe de cada erro em `erros`),
`413` (corpo grande demais) e `500` (erro interno, sem detalhes técnicos).

## Como ver as inscrições recebidas

Por privacidade, **não existe endpoint público para listar inscrições**. Para consultar:

- abra `back/database/inscricoes.db` no [DB Browser for SQLite](https://sqlitebrowser.org/), ou
- use o terminal: `sqlite3 back/database/inscricoes.db "SELECT * FROM inscricoes;"`

## Segurança e privacidade

- Validação no frontend **e** no backend (obrigatórios, e-mail, telefone com DDD, data, listas fixas).
- Consultas SQL parametrizadas; remoção de tags HTML e caracteres de controle das entradas.
- Nada é guardado no `localStorage`; os dados só existem no banco.
- Sem endpoint de listagem, sem login e sem painel administrativo.
- Corpo da requisição limitado a 10 KB e cabeçalhos de segurança básicos (CSP, `nosniff`).
- Nenhum dado de crianças é obrigatório. A data de nascimento é opcional.
- A política de privacidade (janela no formulário) é um texto simples. **Revise com a
  instituição antes de publicar**, para confirmar finalidade, prazo de guarda e contato.
- `back/database/*.db` está no `.gitignore` para não subir dados pessoais ao repositório.

## Imagens

As ilustrações em `front/assets/images/` são SVGs leves, feitos como substitutos. Para usar
**fotos reais** das atividades, coloque os arquivos na mesma pasta (de preferência `.jpg` ou
`.webp`, com até 150 KB cada, em proporção 4:3) e atualize o `src` e o `alt` correspondentes
no `index.html`. Só use fotos com autorização de uso de imagem, especialmente de crianças.

## Checklist de testes manuais

1. `npm start` e abrir http://localhost:3000, a página carrega.
2. Clicar em cada item do menu: a página rola até a seção.
3. Reduzir a janela (ou usar o modo celular do navegador): o menu vira botão e abre/fecha.
4. Enviar o formulário vazio: aparecem mensagens de erro nos campos obrigatórios.
5. Digitar um e-mail inválido (`maria@x`): erro de formato. Digitar o telefone: a máscara é aplicada.
6. Preencher tudo corretamente e enviar: o botão mostra "Enviando..." e, depois da resposta
   do servidor, aparece a mensagem de sucesso.
7. Conferir o registro no SQLite (veja "Como ver as inscrições recebidas").
8. Abrir http://localhost:3000/api/health: retorna `{"status":"ok", ...}`.
