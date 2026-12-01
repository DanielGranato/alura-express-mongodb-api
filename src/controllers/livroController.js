import livro from "../models/Livro.js";
import { autor } from "../models/Autor.js";
import { enviarCapa, removerCapa } from "../services/armazenamentoDeCapas.js";
import identificaImagem from "../utils/identificaImagem.js";

// o cliente não pode definir a capa pelo JSON, nem com chaves como "capa.caminho"
function semCapa(dados = {}) {
    const ehCapa = (chave) => chave === "capa" || chave.startsWith("capa.");
    return Object.fromEntries(
        Object.entries(dados)
            // bloqueia também operadores do MongoDB, como $set e $rename
            .filter(([chave]) => !ehCapa(chave) && !chave.startsWith("$"))
    );
}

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
        const novoLivro = semCapa(req.body);
        const autorEncontrado = await autor.findById(novoLivro.autor);
        if (!autorEncontrado) {
            return res.status(404).json({ message: "Autor não encontrado" });
        }
        const livroCompleto = { ...novoLivro, autor: { ...autorEncontrado._doc }};
        const livroCriado = await livro.create(livroCompleto);
        res.status(201).json({ message: "Livro cadastrado com sucesso", livro: livroCriado });
    }

    static async atualizarLivro(req, res) {
        const livroAtualizado = await livro.findByIdAndUpdate(req.params.id, semCapa(req.body), { new: true, runValidators: true });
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
