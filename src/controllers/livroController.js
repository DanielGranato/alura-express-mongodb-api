import livro from "../models/Livro.js";
import { autor } from "../models/Autor.js";
import { enviarCapa, removerCapa } from "../services/armazenamentoDeCapas.js";
import identificaImagem from "../utils/identificaImagem.js";
import { paginar } from "../utils/paginar.js";
import { montarFiltro, montarOrdenacao } from "../utils/filtrosDeLivros.js";

// remove do JSON o que o cliente não pode definir:
// - a capa, que só muda pela rota de upload;
// - chaves com ponto, como "capa.caminho" ou "autor.nome", que alteram só uma parte do campo;
// - operadores do MongoDB, como $set e $rename.
function semCamposProtegidos(dados = {}) {
    return Object.fromEntries(
        Object.entries(dados)
            .filter(([chave]) => chave !== "capa" && !chave.includes(".") && !chave.startsWith("$"))
    );
}

// No Express 5, erros de funções async vão direto para o middleware de erro
class LivroController {

    // Lista os livros com filtros, ordenação e paginação opcionais.
    // Fluxo: a rota valida a URL (validacoes.js) → montamos o filtro e a ordem
    // (filtrosDeLivros.js) → paginar() consulta o banco e devolve a página com os totais.
    static async listarLivros(req, res) {
        const filtro = montarFiltro(req.query);
        const ordenacao = montarOrdenacao(req.query);
        const resultado = await paginar(livro, filtro, req.query, ordenacao);
        res.status(200).json(resultado);
    }

    static async listarLivroPorId(req, res) {
        const livroEncontrado = await livro.findById(req.params.id);
        if (!livroEncontrado) {
            return res.status(404).json({ message: "Livro não encontrado" });
        }
        res.status(200).json(livroEncontrado);
    }

    static async cadastrarLivro(req, res) {
        // no Express 5, req.body fica undefined quando a requisição não traz corpo
        const novoLivro = semCamposProtegidos(req.body);
        const autorEncontrado = await autor.findById(novoLivro.autor);
        if (!autorEncontrado) {
            return res.status(404).json({ message: "Autor não encontrado" });
        }
        const livroCompleto = { ...novoLivro, autor: { ...autorEncontrado._doc }};
        const livroCriado = await livro.create(livroCompleto);
        res.status(201).json({ message: "Livro cadastrado com sucesso", livro: livroCriado });
    }

    static async atualizarLivro(req, res) {
        const dados = semCamposProtegidos(req.body);

        // se o autor foi enviado, vale a mesma regra do cadastro: o id precisa existir
        if (dados.autor !== undefined) {
            const autorEncontrado = await autor.findById(dados.autor);
            if (!autorEncontrado) {
                return res.status(404).json({ message: "Autor não encontrado" });
            }
            dados.autor = { ...autorEncontrado._doc };
        }

        const livroAtualizado = await livro.findByIdAndUpdate(req.params.id, dados, { new: true, runValidators: true });
        if (!livroAtualizado) {
            return res.status(404).json({ message: "Livro não encontrado" });
        }
        res.status(200).json({ message: "Livro atualizado com sucesso", livro: livroAtualizado });
    }

    static async excluirLivro(req, res) {
        const livroExcluido = await livro.findByIdAndDelete(req.params.id);
        if (!livroExcluido) {
            return res.status(404).json({ message: "Livro não encontrado" });
        }
        if (livroExcluido.capa?.caminho) {
            await removerCapa(livroExcluido.capa.caminho);
        }
        res.status(200).json({ message: "Livro excluído com sucesso" });
    }

    static async enviarCapaDoLivro(req, res) {
        if (!req.file) {
            return res.status(400).json({ message: "Envie a imagem no campo 'capa'" });
        }
        const formato = identificaImagem(req.file.buffer);
        if (!formato) {
            return res.status(400).json({ message: "Formato inválido. Use JPEG, PNG ou WebP" });
        }
        // confere o livro antes, para não enviar um arquivo sem dono
        if (!await livro.exists({ _id: req.params.id })) {
            return res.status(404).json({ message: "Livro não encontrado" });
        }

        const capa = await enviarCapa(req.file.buffer, formato);

        let livroAnterior;
        try {
            // sem a opção new, o retorno é o livro como estava antes da troca
            livroAnterior = await livro.findByIdAndUpdate(req.params.id, { capa });
        } catch (erro) {
            await removerCapa(capa.caminho);
            throw erro;
        }
        if (!livroAnterior) {
            await removerCapa(capa.caminho);
            return res.status(404).json({ message: "Livro não encontrado" });
        }
        if (livroAnterior.capa?.caminho) {
            await removerCapa(livroAnterior.capa.caminho);
        }

        res.status(200).json({ message: "Capa enviada com sucesso", capa });
    }

    // Mantida por compatibilidade com a rota /livros/busca. A diferença para a listagem
    // está só na rota, que exige ao menos um filtro; a consulta em si é a mesma.
    static async buscarLivros(req, res) {
        return LivroController.listarLivros(req, res);
    }

}

export default LivroController;
