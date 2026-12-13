const LIMITE_PADRAO = 10;
const LIMITE_MAXIMO = 50;

/*
 * Busca uma página de resultados e conta o total de itens que atendem ao filtro.
 *
 * - filtro:    o que buscar (veja montarFiltro, em filtrosDeLivros.js)
 * - pagina e limite: já validados na rota (inteiros, limite até LIMITE_MAXIMO)
 * - ordenacao: a ordem escolhida pelo cliente (veja montarOrdenacao). Pode ser {}.
 *
 * Exemplo: pagina 3 com limite 10 pula 20 itens e devolve os 10 seguintes.
 */
async function paginar(modelo, filtro, { pagina, limite } = {}, ordenacao = {}) {
    const paginaAtual = Number(pagina ?? 1);
    const itensPorPagina = Number(limite ?? LIMITE_PADRAO);

    // a busca da página e a contagem do total não dependem uma da outra,
    // por isso rodam ao mesmo tempo
    const [dados, total] = await Promise.all([
        modelo.find(filtro)
            // A ordem escolhida vem primeiro. O _id entra por último como desempate:
            // vários livros podem ter o mesmo preço, e sem um critério final o MongoDB
            // poderia ordená-los de um jeito diferente a cada consulta, repetindo ou
            // pulando itens entre as páginas.
            .sort({ ...ordenacao, _id: 1 })
            .skip((paginaAtual - 1) * itensPorPagina)
            .limit(itensPorPagina),
        modelo.countDocuments(filtro)
    ]);

    return {
        dados,
        paginacao: {
            pagina: paginaAtual,
            limite: itensPorPagina,
            total,
            totalPaginas: Math.ceil(total / itensPorPagina)
        }
    };
}

export { paginar, LIMITE_PADRAO, LIMITE_MAXIMO };
