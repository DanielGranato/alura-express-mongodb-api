import express from "express";
import AutorController from "../controllers/autorController.js";
import {
    validaId,
    validaPaginacao,
    validaCadastroDeAutor,
    validaAtualizacaoDeAutor
} from "../middlewares/validacoes.js";

const routes = express.Router();

routes.get("/autores", validaPaginacao, AutorController.listarAutores);
routes.get("/autores/:id", validaId, AutorController.listarAutorPorId);
routes.post("/autores", validaCadastroDeAutor, AutorController.cadastrarAutor);
routes.put("/autores/:id", validaAtualizacaoDeAutor, AutorController.atualizarAutor);
routes.delete("/autores/:id", validaId, AutorController.excluirAutor);

export default routes;
