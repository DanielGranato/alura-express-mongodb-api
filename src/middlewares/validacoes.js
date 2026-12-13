import { body, param, query, validationResult } from "express-validator";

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

const validaBuscaDeLivros = [
    filtroDeTexto("editora", "editora"),
    filtroDeTexto("titulo", "titulo"),
    query().custom((_, { req }) => req.query.editora !== undefined || req.query.titulo !== undefined)
        .withMessage("Informe ao menos um filtro: titulo ou editora"),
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
    validaCadastroDeLivro,
    validaAtualizacaoDeLivro,
    validaBuscaDeLivros,
    validaCadastroDeAutor,
    validaAtualizacaoDeAutor
};
