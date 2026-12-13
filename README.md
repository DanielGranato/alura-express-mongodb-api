# API REST de Livraria — Node.js, Express e MongoDB

API REST para gerenciar **livros** e **autores**, com upload de capas.

A base do projeto (CRUD, Mongoose, relacionamento por embedding e busca por editora) foi desenvolvida no curso da Alura *Node.js: criando uma API Rest com Express e MongoDB*. Dos middlewares em diante, as funcionalidades são implementações próprias, a partir dos temas do curso de back end da UTN (veja [Créditos](#créditos)):

- validação das requisições com **express-validator** e validação de schema no **Mongoose**;
- tratamento centralizado de erros e resposta para rotas inexistentes;
- limite de requisições (**rate limit**);
- upload da capa do livro com **Multer** e armazenamento no **Supabase Storage**.

### Melhorias além do plano inicial

Depois de concluídas as etapas acima, o projeto ganhou melhorias que **não estavam previstas no plano original**, a partir dos temas *buscas e filtros* e *paginação* do mesmo curso:

- **Busca de livros por título com expressão regular (regex)**: parcial e sem diferenciar maiúsculas de minúsculas, o que permite encontrar o livro digitando só uma palavra ou um pedaço dela. Pode ser combinada com a busca por editora. ✅ Disponível.
- **Paginação das listagens** de livros e autores e dos resultados da busca, com `pagina` e `limite`. ✅ Disponível.
- **Filtro por faixa de preço** (`precoMin` e `precoMax`) e **ordenação** dos livros por título, preço ou páginas. ✅ Disponível.

Ficaram de fora, por terem pouco ganho para o tamanho do projeto, os filtros por faixa de páginas e por nome do autor. Eles podem ser acrescentados no futuro com a mesma estrutura.

O projeto é somente a API e não tem interface de usuário. Para testar todas as rotas, use uma ferramenta como Postman, Insomnia ou Thunder Client.

## Tecnologias

- [Node.js](https://nodejs.org/) (ES Modules)
- [Express 5](https://expressjs.com/)
- [Mongoose](https://mongoosejs.com/)
- [MongoDB Atlas](https://www.mongodb.com/atlas)
- [express-validator](https://express-validator.github.io/)
- [express-rate-limit](https://www.npmjs.com/package/express-rate-limit)
- [Multer](https://www.npmjs.com/package/multer) (upload de arquivos)
- [Supabase Storage](https://supabase.com/docs/guides/storage) (armazenamento das capas)
- [Nodemon](https://nodemon.io/) (ambiente de desenvolvimento)

## Estrutura do projeto

```
├── server.js                          # Ponto de entrada: sobe o servidor na porta 3000
└── src/
    ├── app.js                         # Configura o Express, conecta ao banco e registra rotas e middlewares
    ├── config/
    │   ├── dbConnect.js               # Conexão com o MongoDB via Mongoose
    │   └── supabase.js                # Cliente do Supabase (somente no back end)
    ├── models/
    │   ├── Autor.js                   # Schema e model de autor (exporta também o autorSchema)
    │   └── Livro.js                   # Schema e model de livro, com o autor embutido e a capa
    ├── middlewares/
    │   ├── limitadorDeRequisicoes.js  # Rate limit (429)
    │   ├── validacoes.js              # Regras do express-validator para cada rota
    │   ├── uploadDeCapa.js            # Multer: recebe a imagem em memória (até 2 MB)
    │   ├── manipulador404.js          # Rota não encontrada
    │   └── manipuladorDeErros.js      # Tratamento centralizado de erros
    ├── services/
    │   └── armazenamentoDeCapas.js    # Envia e remove capas no Supabase Storage
    ├── utils/
    │   ├── identificaImagem.js        # Confere o formato real da imagem pelos primeiros bytes
    │   ├── escapaRegex.js             # Escapa o texto da busca antes de virar expressão regular
    │   ├── filtrosDeLivros.js         # Converte os parâmetros da URL em filtro e ordenação do MongoDB
    │   └── paginar.js                 # Busca uma página de resultados e calcula o total de páginas
    ├── controllers/
    │   ├── autorController.js
    │   └── livroController.js
    └── routes/
        ├── autoresRoutes.js
        └── livrosRoutes.js
```

O fluxo de uma requisição segue o padrão **rate limit → validação → controller → model → banco**. Na rota de capa, o upload (Multer) entra entre a validação e o controller. Os erros são encaminhados ao middleware de erro.

## Como executar

### Pré-requisitos

- Node.js **20.12 ou superior** (o projeto usa `process.loadEnvFile()` para ler o `.env`)
- Um cluster no MongoDB Atlas (ou uma instância local do MongoDB)
- Um projeto no [Supabase](https://supabase.com/) com um bucket **público** para as capas (o plano gratuito basta)

### Passo a passo

```bash
# 1. Clonar o repositório
git clone https://github.com/DanielGranato/alura-express-mongodb-api.git
cd alura-express-mongodb-api

# 2. Instalar as dependências
npm install

# 3. Criar o arquivo .env a partir do exemplo
cp .env.example .env
```

Edite o `.env` com os seus dados:

```env
DB_CONNECTION_STRING=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/<database>

SUPABASE_URL=https://<projeto>.supabase.co
SUPABASE_SECRET_KEY=<chave secreta do projeto>
SUPABASE_BUCKET=capas
```

A `SUPABASE_SECRET_KEY` dá acesso total ao projeto no Supabase: ela deve ficar apenas no `.env` (que está no `.gitignore`) e nunca ir para o front end ou para o GitHub.

```bash
# 4. Rodar em modo de desenvolvimento (reinicia a cada alteração)
npm run dev

# ou em modo normal
npm start
```

A API fica disponível em `http://localhost:3000`.

## Endpoints

### Livros

| Método | Rota                                       | Descrição                                   |
|--------|--------------------------------------------|---------------------------------------------|
| GET    | `/livros`                                  | Lista os livros (filtros, ordenação e paginação opcionais) |
| GET    | `/livros/busca?titulo=...&editora=...`     | Busca livros por título, editora ou preço (exige ao menos um filtro) |
| GET    | `/livros/:id`                              | Busca um livro pelo id                      |
| POST   | `/livros`                                  | Cadastra um livro                           |
| PUT    | `/livros/:id`                              | Atualiza um livro                           |
| DELETE | `/livros/:id`                              | Exclui um livro (e a sua capa)              |
| PUT    | `/livros/:id/capa`                         | Envia ou troca a capa do livro              |

### Autores

| Método | Rota            | Descrição               |
|--------|-----------------|-------------------------|
| GET    | `/autores?pagina=1&limite=10` | Lista os autores, com paginação |
| GET    | `/autores/:id`  | Busca um autor pelo id  |
| POST   | `/autores`      | Cadastra um autor       |
| PUT    | `/autores/:id`  | Atualiza um autor       |
| DELETE | `/autores/:id`  | Exclui um autor         |

## Exemplos de uso

### Cadastrar um autor

`POST /autores`

```json
{
  "nome": "Machado de Assis",
  "nacionalidade": "brasileira"
}
```

### Cadastrar um livro

`POST /livros`. No campo `autor`, envie apenas o **id** de um autor já cadastrado:

```json
{
  "titulo": "Dom Casmurro",
  "editora": "Companhia das Letras",
  "preco": 49.9,
  "paginas": 256,
  "autor": "<id-do-autor>"
}
```

O controller busca o autor pelo id e salva uma cópia dos dados dele dentro do livro:

```json
{
  "_id": "...",
  "titulo": "Dom Casmurro",
  "editora": "Companhia das Letras",
  "preco": 49.9,
  "paginas": 256,
  "autor": {
    "_id": "...",
    "nome": "Machado de Assis",
    "nacionalidade": "brasileira"
  }
}
```

### Buscar livros por título e editora

```
GET /livros/busca?titulo=casmurro
GET /livros/busca?editora=Companhia das Letras
GET /livros/busca?titulo=casmurro&editora=Companhia das Letras
```

- **`titulo`:** usa **regex** (o operador `$regex` do MongoDB, com a opção `i`), o que torna a busca **parcial** e sem diferença entre maiúsculas e minúsculas. Uma única palavra já basta: `titulo=hobbit` e `titulo=HOBB` encontram "O Hobbit".
- **`editora`:** comparação **exata**.
- Com os dois filtros, o livro precisa atender aos dois ao mesmo tempo.
- Sem nenhum filtro (`titulo`, `editora`, `precoMin` ou `precoMax`), a resposta é `400`. Se nada for encontrado, a resposta é `200` com uma lista vazia.
- O texto digitado é **escapado** antes de virar regex: caracteres como `(`, `+` e `.` valem como texto comum. Sem isso, o usuário poderia enviar um padrão que trave a consulta.

Limitações atuais da busca por título:

- Com **várias palavras**, elas precisam estar juntas e na mesma ordem: `senhor dos anéis` encontra "O Senhor dos Anéis", mas `senhor anéis` não.
- A diferença de **acentos** conta: `anéis` e `aneis` não são equivalentes.

### Filtro por preço e ordenação

Os parâmetros abaixo funcionam em `GET /livros` e em `GET /livros/busca`, podem ser combinados entre si, com o `titulo` e a `editora` e com a paginação:

```
GET /livros?precoMin=20&precoMax=80
GET /livros?ordenacao=preco:desc
GET /livros/busca?titulo=senhor&precoMax=100&ordenacao=titulo:asc&pagina=1&limite=5
```

| Parâmetro   | Descrição                          | Valores aceitos                                   |
|-------------|------------------------------------|---------------------------------------------------|
| `precoMin`  | Preço mínimo (inclusive)           | Número maior ou igual a 0, aceita decimais        |
| `precoMax`  | Preço máximo (inclusive)           | Número maior ou igual a 0, e não menor que o `precoMin` |
| `ordenacao` | Campo e direção, no formato `campo:direcao` | Campos: `titulo`, `preco`, `paginas`. Direções: `asc` (padrão) e `desc` |

**Como funciona o fluxo de uma listagem:**

1. **Validação** (`validacoes.js`): cada parâmetro é conferido, e qualquer erro vira um `400` com todas as mensagens.
2. **Filtro** (`montarFiltro`): `titulo`, `editora`, `precoMin` e `precoMax` viram o filtro do MongoDB. A faixa de preço usa `$gte` (maior ou igual) e `$lte` (menor ou igual).
3. **Ordenação** (`montarOrdenacao`): `preco:desc` vira `{ preco: -1 }`.
4. **Paginação** (`paginar`): aplica o filtro e a ordem, pula os itens das páginas anteriores e devolve a página pedida com os totais.

**Observações:**

- Só os campos `titulo`, `preco` e `paginas` aceitam ordenação. É uma lista fechada de propósito, e qualquer outro nome responde `400`.
- Quando vários livros têm o mesmo valor no campo escolhido (o mesmo preço, por exemplo), o `_id` desempata. Assim a ordem é sempre a mesma e nenhum livro se repete ou some entre páginas.
- Livros **sem preço** cadastrado não aparecem quando se usa `precoMin` ou `precoMax`.
- A ordenação por `titulo` segue a ordem dos caracteres: letras maiúsculas vêm antes das minúsculas, e as letras acentuadas vêm depois das demais.
- Os nomes dos parâmetros diferenciam maiúsculas de minúsculas: `ordenacao=PRECO` é recusado.

### Paginação

As listagens `GET /livros`, `GET /autores` e `GET /livros/busca` devolvem os resultados por **página**, e não mais todos de uma vez:

```
GET /livros?pagina=2&limite=5
GET /livros/busca?titulo=casmurro&pagina=1&limite=20
```

| Parâmetro | Descrição                    | Padrão | Valores aceitos        |
|-----------|------------------------------|--------|------------------------|
| `pagina`  | Número da página             | 1      | Inteiro de 1 a 1.000.000 |
| `limite`  | Quantidade de itens por página | 10   | Inteiro de 1 a 50      |

Resposta:

```json
{
  "dados": [ { "_id": "...", "titulo": "Dom Casmurro" } ],
  "paginacao": {
    "pagina": 2,
    "limite": 5,
    "total": 12,
    "totalPaginas": 3
  }
}
```

- Os itens vêm ordenados pelo `_id`, para que a mesma consulta devolva sempre a mesma ordem e nenhum item se repita entre páginas.
- Uma página além da última responde `200` com `dados` vazio. O `total` e o `totalPaginas` continuam corretos.
- Valores inválidos (`pagina=0`, `limite=51`, texto, decimais ou parâmetro repetido) respondem `400`.
- **Mudança de formato:** antes, essas listagens devolviam diretamente uma lista. Agora a lista fica no campo `dados`.

### Enviar a capa de um livro

`PUT /livros/:id/capa`, com o corpo em **`multipart/form-data`** e um único campo do tipo arquivo chamado **`capa`** (JPEG, PNG ou WebP, até 2 MB). No Postman: **Body → form-data**, key `capa` com o tipo **File**.

```json
{
  "message": "Capa enviada com sucesso",
  "capa": {
    "url": "https://<projeto>.supabase.co/storage/v1/object/public/capas/livros/<uuid>.png",
    "caminho": "livros/<uuid>.png"
  }
}
```

- O formato é conferido pelos **primeiros bytes do arquivo**, e não pela extensão ou pelo tipo informado pelo cliente.
- O nome do arquivo é gerado pela API (UUID).
- Ao trocar a capa, a anterior é removida do Storage. Ao excluir o livro, a capa também é removida.
- A capa só pode ser definida por essa rota: o campo `capa` é ignorado no cadastro e na atualização por JSON.

## Validação de entrada

A validação acontece em duas camadas:

1. **Na rota (express-validator):** confere a requisição antes de chegar ao controller. Se alguma regra falhar, a resposta é `400` com todas as mensagens.
2. **No model (Mongoose):** confere os dados antes de salvar, inclusive nas atualizações (`runValidators: true`). Os schemas usam `strict: "throw"`, então campos que não existem no model geram erro em vez de serem descartados em silêncio.

| Campo                  | Regras                                                   |
|------------------------|----------------------------------------------------------|
| `:id` (nas rotas)      | Precisa ser um ObjectId válido                           |
| `titulo`               | Obrigatório no cadastro, texto não vazio, até 150 caracteres |
| `editora`              | Texto não vazio, até 100 caracteres                      |
| `preco`                | Número maior ou igual a 0                                |
| `paginas`              | Número inteiro maior ou igual a 1                        |
| `autor` (no cadastro)  | Id válido de um autor já cadastrado                      |
| `nome` do autor        | Obrigatório no cadastro, entre 2 e 100 caracteres        |
| `nacionalidade`        | Texto não vazio, até 60 caracteres                       |

Os campos de texto têm os espaços do início e do fim removidos (`trim`). Na busca (`/livros/busca`), é preciso informar ao menos um dos filtros: `titulo`, `editora`, `precoMin` ou `precoMax`. Cada filtro de texto não pode ser vazio, deve aparecer uma única vez e tem no máximo 150 caracteres. Nas listagens de livros, os parâmetros de preço e de ordenação seguem as regras da seção [Filtro por preço e ordenação](#filtro-por-preço-e-ordenação). Em todas as listagens, `pagina` e `limite` devem ser inteiros dentro dos limites da seção [Paginação](#paginação).

## Tratamento de erros

As respostas de erro são em JSON, no formato `{ "message": "..." }`. Por usar o Express 5, os erros de funções `async` chegam ao middleware de erro sem `try/catch` nos controllers.

| Status | Quando acontece                                                        |
|--------|------------------------------------------------------------------------|
| 400    | Id ou valor inválido, falha de validação, campo não permitido, JSON mal formado, busca sem filtros ou com filtro inválido, ou capa ausente/em formato inválido |
| 404    | Livro, autor ou rota não encontrados                                   |
| 413    | Corpo da requisição grande demais ou capa acima de 2 MB                |
| 429    | Limite de requisições excedido                                         |
| 500    | Erro inesperado (o detalhe aparece só no log do servidor)              |

Exemplo:

```json
{ "message": "Dados inválidos: O preço não pode ser negativo" }
```

## Rate limit

Cada IP pode fazer até **100 requisições a cada 15 minutos**, somando todas as rotas. Acima disso, a API responde `429 Too Many Requests`:

```json
{ "message": "Muitas requisições. Tente novamente mais tarde" }
```

Os cabeçalhos `RateLimit` e `RateLimit-Policy` informam o limite, e o `Retry-After` indica, em segundos, quanto esperar após um `429`. Para mudar os valores, ajuste `limit` e `windowMs` em `src/middlewares/limitadorDeRequisicoes.js`.

A contagem fica em memória e zera quando o servidor reinicia. Se a API for publicada atrás de um proxy, configure o `trust proxy` do Express.

## Solução de problemas

Se a conexão com o Atlas falhar com `MongooseServerSelectionError` (às vezes junto de `SSL alert number 80`), confira em **Network Access** se o seu IP atual está liberado.

## Relacionamento entre livro e autor

O projeto usa **embedding**: o `autorSchema` é importado no model de livro, e cada livro guarda uma cópia do autor.

- **Vantagem:** a leitura de um livro já traz o autor completo numa única consulta, sem precisar de `populate`.
- **Limitação:** se um autor for atualizado, os livros cadastrados antes continuam com os dados antigos.

A alternativa seria a **referência** (`ObjectId` + `ref` + `populate`), em que o livro guarda só o id do autor, parecido com uma chave estrangeira no SQL.

## Créditos

- **Base do projeto:** curso da [Alura](https://www.alura.com.br/) *Node.js: criando uma API Rest com Express e MongoDB* (CRUD de livros e autores, Mongoose, MongoDB Atlas, embedding do autor no livro e busca por editora).
- **Implementações próprias**, a partir dos temas do curso de back end da UTN: middlewares de tratamento de erros e 404, rate limit, validação com express-validator e de schema no Mongoose, e upload de capas com Multer e Supabase Storage.
- **Melhorias não previstas no plano inicial**, também a partir dos temas do curso: busca de livros por título, paginação das listagens, filtro por faixa de preço e ordenação.
