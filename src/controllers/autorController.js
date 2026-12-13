import { autor } from "../models/Autor.js";
import { paginar } from "../utils/paginar.js";

// No Express 5, erros de funções async vão direto para o middleware de erro
class AutorController {

    static async listarAutores(req, res) {
        const resultado = await paginar(autor, {}, req.query);
        res.status(200).json(resultado);
    }

    static async listarAutorPorId(req, res) {
        const autorEncontrado = await autor.findById(req.params.id);
        if (!autorEncontrado) {
            return res.status(404).json({ message: "Autor não encontrado" });
        }
        res.status(200).json(autorEncontrado);
    }

    static async cadastrarAutor(req, res) {
        const novoAutor = await autor.create(req.body);
        res.status(201).json({ message: "Autor cadastrado com sucesso", autor: novoAutor });
    }

    static async atualizarAutor(req, res) {
        const autorAtualizado = await autor.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!autorAtualizado) {
            return res.status(404).json({ message: "Autor não encontrado" });
        }
        res.status(200).json({ message: "Autor atualizado com sucesso", autor: autorAtualizado });
    }

    static async excluirAutor(req, res) {
        const autorExcluido = await autor.findByIdAndDelete(req.params.id);
        if (!autorExcluido) {
            return res.status(404).json({ message: "Autor não encontrado" });
        }
        res.status(200).json({ message: "Autor excluído com sucesso" });
    }
}

export default AutorController;
