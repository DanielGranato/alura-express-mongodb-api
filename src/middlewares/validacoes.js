import { body, param, query, validationResult } from "express-validator";
import { LIMITE_MAXIMO } from "../utils/paginar.js";
import { CAMPOS_ORDENAVEIS, DIRECOES } from "../utils/filtrosDeLivros.js";

// roda por último na cadeia: se alguma regra falhou, responde 400 sem chegar ao controller
function resultadoDaValidacao(req, res, next) {
    const resultado = validationResult(req);
    if (resultado.isEmpty()) {
        return next();
    }
    const mensagens = resultado.array().map((erro) => erro.msg);
    res.status(400).json({ message: `Dados inválidos: ${mensagens.join("; ")}` });
}

const validaId = [
    param("id").isMongoId().withMessage("O id informado é inválido"),
    resultadoDaValidacao
];

// campos de texto: se enviados, precisam ser texto e não podem ficar em branco
const texto = (campo, nome, { obrigatorio = false } = {}) => {
    const regra = body(campo);
    if (obrigatorio) {
        regra.exists().withMessage(`${nome} é obrigatório`).bail();
    } else {
        regra.optional();
    }
    return regra
        .isString().withMessage(`${nome} deve ser um texto`).bail()
        .trim()
        .notEmpty().withMessage(`${nome} não pode ficar em branco`);
};

const validaCadastroDeLivro = [
    texto("titulo", "O título", { obrigatorio: true }),
    texto("editora", "A editora"),
    body("preco").optional()
        .isFloat({ min: 0 }).withMessage("O preço deve ser um número maior ou igual a 0"),
    body("paginas").optional()
        .isInt({ min: 1 }).withMessage("As páginas devem ser um número inteiro maior ou igual a 1"),
    body("autor")
        .isMongoId().withMessage("Informe um id de autor válido"),
    resultadoDaValidacao
];

const validaAtualizacaoDeLivro = [
    ...validaId.slice(0, -1),
    texto("titulo", "O título"),
    texto("editora", "A editora"),
    body("preco").optional()
        .isFloat({ min: 0 }).withMessage("O preço deve ser um número maior ou igual a 0"),
    body("paginas").optional()
        .isInt({ min: 1 }).withMessage("As páginas devem ser um número inteiro maior ou igual a 1"),
    // o autor é enviado como id, igual ao cadastro
    body("autor").optional()
        .isMongoId().withMessage("Informe um id de autor válido"),
    resultadoDaValidacao
];

// filtro de texto da busca: se enviado, precisa ser um único texto não vazio
// (isString também recusa o parâmetro repetido na URL, que chega como lista)
const filtroDeTexto = (campo, nome) =>
    query(campo).optional()
        .isString().withMessage(`O filtro ${nome} deve ser informado uma única vez, em texto`).bail()
        .notEmpty({ ignore_whitespace: true }).withMessage(`O filtro ${nome} não pode ficar em branco`).bail()
        .isLength({ max: 150 }).withMessage(`O filtro ${nome} deve ter no máximo 150 caracteres`);

// parâmetro numérico da paginação: se enviado, precisa ser um único número inteiro dentro do intervalo
// (isString também recusa o parâmetro repetido na URL, que chega como lista)
const inteiroDaPaginacao = (campo, mensagem, { max }) =>
    query(campo).optional()
        .isString().withMessage(mensagem).bail()
        .isInt({ min: 1, max, allow_leading_zeroes: false }).withMessage(mensagem);

const regrasDePaginacao = [
    inteiroDaPaginacao("pagina", "A página deve ser um número inteiro maior ou igual a 1", { max: 1000000 }),
    inteiroDaPaginacao("limite", `O limite deve ser um número inteiro entre 1 e ${LIMITE_MAXIMO}`, { max: LIMITE_MAXIMO })
];

const validaPaginacao = [
    ...regrasDePaginacao,
    resultadoDaValidacao
];

// filtro de preço: se enviado, precisa ser um único número maior ou igual a 0 (aceita decimais)
// (isString também recusa o parâmetro repetido na URL, que chega como lista)
const filtroDePreco = (campo, nome) =>
    query(campo).optional()
        .isString().withMessage(`O ${nome} deve ser informado uma única vez, como número`).bail()
        .isFloat({ min: 0 }).withMessage(`O ${nome} deve ser um número maior ou igual a 0`);

// ordenação no formato campo:direcao, como "preco:desc". A direção é opcional (o padrão é asc).
// Os campos permitidos vêm de CAMPOS_ORDENAVEIS, a mesma lista que o montarOrdenacao usa.
const formatoDaOrdenacao = new RegExp(`^(${CAMPOS_ORDENAVEIS.join("|")})(:(${Object.keys(DIRECOES).join("|")}))?$`);

const regraDeOrdenacao =
    query("ordenacao").optional()
        .isString().withMessage("A ordenação deve ser informada uma única vez, em texto").bail()
        .matches(formatoDaOrdenacao)
        .withMessage(`A ordenação deve ter o formato campo:direcao. Campos: ${CAMPOS_ORDENAVEIS.join(", ")}. Direções: ${Object.keys(DIRECOES).join(", ")}`);

// regras comuns às listagens de livros: filtros, ordenação e paginação.
// Cada regra só confere um parâmetro; quem junta os erros e responde 400 é o resultadoDaValidacao.
const regrasDeListagemDeLivros = [
    filtroDeTexto("editora", "editora"),
    filtroDeTexto("titulo", "titulo"),
    filtroDePreco("precoMin", "preço mínimo"),
    filtroDePreco("precoMax", "preço máximo"),
    // cruza dois parâmetros: o mínimo não pode ser maior que o máximo
    query().custom((_, { req }) => {
        const { precoMin, precoMax } = req.query;
        return precoMin === undefined || precoMax === undefined || Number(precoMin) <= Number(precoMax);
    }).withMessage("O preço mínimo não pode ser maior que o máximo"),
    regraDeOrdenacao,
    ...regrasDePaginacao
];

// GET /livros: os filtros são opcionais
const validaListagemDeLivros = [
    ...regrasDeListagemDeLivros,
    resultadoDaValidacao
];

// GET /livros/busca: exige ao menos um filtro, para a busca não devolver tudo sem querer
const validaBuscaDeLivros = [
    ...regrasDeListagemDeLivros,
    query().custom((_, { req }) =>
        ["titulo", "editora", "precoMin", "precoMax"].some((filtro) => req.query[filtro] !== undefined)
    ).withMessage("Informe ao menos um filtro: titulo, editora, precoMin ou precoMax"),
    resultadoDaValidacao
];

const validaCadastroDeAutor = [
    texto("nome", "O nome do autor", { obrigatorio: true }),
    texto("nacionalidade", "A nacionalidade"),
    resultadoDaValidacao
];

const validaAtualizacaoDeAutor = [
    ...validaId.slice(0, -1),
    texto("nome", "O nome do autor"),
    texto("nacionalidade", "A nacionalidade"),
    resultadoDaValidacao
];

export {
    validaId,
    validaPaginacao,
    validaListagemDeLivros,
    validaCadastroDeLivro,
    validaAtualizacaoDeLivro,
    validaBuscaDeLivros,
    validaCadastroDeAutor,
    validaAtualizacaoDeAutor
};
