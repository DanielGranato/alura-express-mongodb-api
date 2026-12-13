import express from "express";
import LivroController from "../controllers/livroController.js";
import uploadDeCapa from "../middlewares/uploadDeCapa.js";
import {
    validaId,
    validaListagemDeLivros,
    validaCadastroDeLivro,
    validaAtualizacaoDeLivro,
    validaBuscaDeLivros
} from "../middlewares/validacoes.js";

const routes = express.Router();

routes.get("/livros", validaListagemDeLivros, LivroController.listarLivros);
routes.get("/livros/busca", validaBuscaDeLivros, LivroController.buscarLivros);
routes.get("/livros/:id", validaId, LivroController.listarLivroPorId);
routes.post("/livros", validaCadastroDeLivro, LivroController.cadastrarLivro);
routes.put("/livros/:id", validaAtualizacaoDeLivro, LivroController.atualizarLivro);
routes.delete("/livros/:id", validaId, LivroController.excluirLivro);
// o id é conferido antes do upload, para não ler o arquivo à toa
routes.put("/livros/:id/capa", validaId, uploadDeCapa, LivroController.enviarCapaDoLivro);

export default routes;
