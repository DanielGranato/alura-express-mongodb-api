import express from "express";
import LivroController from "../controllers/livroController.js";
import uploadDeCapa from "../middlewares/uploadDeCapa.js";

const routes = express.Router();

routes.get("/livros", LivroController.listarLivros);
routes.get("/livros/busca", LivroController.listarLivrosPorEditora);
routes.get("/livros/:id",LivroController.listarLivroPorId);
routes.post("/livros", LivroController.cadastrarLivro);
routes.put("/livros/:id", LivroController.atualizarLivro);
routes.delete("/livros/:id", LivroController.excluirLivro);
routes.put("/livros/:id/capa", uploadDeCapa, LivroController.enviarCapaDoLivro);

export default routes;
