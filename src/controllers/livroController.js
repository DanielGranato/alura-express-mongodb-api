import livro from "../models/Livro.js";
import { autor } from "../models/Autor.js";

// No Express 5, erros de funções async vão direto para o middleware de erro
class LivroController {

    static async listarLivros(req, res) {
        const listaLivros = await livro.find({});
        res.status(200).json(listaLivros);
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
        const novoLivro = req.body ?? {};
        const autorEncontrado = await autor.findById(novoLivro.autor);
        if (!autorEncontrado) {
            return res.status(404).json({ message: "Autor não encontrado" });
        }
        const livroCompleto = { ...novoLivro, autor: { ...autorEncontrado._doc }};
        const livroCriado = await livro.create(livroCompleto);
        res.status(201).json({ message: "Livro cadastrado com sucesso", livro: livroCriado });
    }

    static async atualizarLivro(req, res) {
        const livroAtualizado = await livro.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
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
        res.status(200).json({ message: "Livro excluído com sucesso" });
    }

    static async listarLivrosPorEditora(req, res) {
        const editora = req.query.editora;
        // um parâmetro repetido na URL chega como lista, por isso a checagem do tipo
        if (typeof editora !== "string" || !editora.trim()) {
            return res.status(400).json({ message: "Informe uma editora na busca" });
        }
        const livrosPorEditora = await livro.find({ editora: editora });
        res.status(200).json(livrosPorEditora);
    }

}

export default LivroController;
