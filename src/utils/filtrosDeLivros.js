import escapaRegex from "./escapaRegex.js";

/*
 * Transforma os parâmetros da URL em consultas do MongoDB.
 *
 * Fluxo de uma listagem de livros, como em GET /livros?precoMin=20&ordenacao=preco:desc&pagina=2:
 *
 *   1. validacoes.js    confere cada parâmetro e responde 400 se algo estiver inválido;
 *   2. montarFiltro     converte titulo, editora, precoMin e precoMax no "filtro" do MongoDB;
 *   3. montarOrdenacao  converte "preco:desc" no "sort" do MongoDB;
 *   4. paginar.js       aplica o filtro e a ordem, pula os itens das páginas anteriores
 *                       e devolve a página pedida junto com os totais.
 *
 * Os dois montadores abaixo confiam na etapa 1: não validam nada de novo.
 */

// Campos pelos quais o cliente pode ordenar. É uma lista fechada de propósito:
// aceitar qualquer nome permitiria ordenar por campos sem índice ou por campos internos.
const CAMPOS_ORDENAVEIS = ["titulo", "preco", "paginas"];

// "asc" é crescente (1) e "desc" é decrescente (-1), que é a notação do MongoDB
const DIRECOES = { asc: 1, desc: -1 };

// Exemplo de entrada:  { titulo: "hobbit", precoMin: "20", precoMax: "80" }
// Exemplo de saída:    { titulo: { $regex: "hobbit", $options: "i" }, preco: { $gte: 20, $lte: 80 } }
function montarFiltro({ titulo, editora, precoMin, precoMax }) {
    const filtro = {};

    if (titulo !== undefined) {
        // busca parcial e sem diferenciar maiúsculas de minúsculas ("i");
        // o texto é escapado para que o cliente não consiga enviar uma regex própria
        filtro.titulo = { $regex: escapaRegex(titulo.trim()), $options: "i" };
    }

    if (editora !== undefined) {
        // a editora continua sendo comparada de forma exata
        filtro.editora = editora.trim();
    }

    // a faixa de preço vira um único objeto, com $gte (maior ou igual) e/ou $lte (menor ou igual).
    // Livros sem preço cadastrado ficam de fora, porque o preço deles não está dentro de nenhuma faixa.
    if (precoMin !== undefined || precoMax !== undefined) {
        filtro.preco = {};
        if (precoMin !== undefined) {
            filtro.preco.$gte = Number(precoMin);
        }
        if (precoMax !== undefined) {
            filtro.preco.$lte = Number(precoMax);
        }
    }

    return filtro;
}

// Exemplo de entrada:  { ordenacao: "preco:desc" }  ou  { ordenacao: "titulo" } (sem direção, vale asc)
// Exemplo de saída:    { preco: -1 }                ou  { titulo: 1 }
// Sem o parâmetro, devolve {} e a ordem fica por conta do paginar.js.
function montarOrdenacao({ ordenacao }) {
    if (ordenacao === undefined) {
        return {};
    }
    const [campo, direcao = "asc"] = ordenacao.split(":");
    return { [campo]: DIRECOES[direcao] };
}

export { montarFiltro, montarOrdenacao, CAMPOS_ORDENAVEIS, DIRECOES };
