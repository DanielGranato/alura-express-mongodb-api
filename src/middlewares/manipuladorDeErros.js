import mongoose from "mongoose";
import multer from "multer";

function manipuladorDeErros(erro, req, res, next) {
    // se a resposta já começou a ser enviada, o Express precisa encerrá-la
    if (res.headersSent) {
        return next(erro);
    }

    if (erro instanceof mongoose.Error.CastError) {
        return res.status(400).json({ message: `Valor inválido para o campo ${erro.path}` });
    }

    if (erro instanceof mongoose.Error.ValidationError) {
        // erros de tipo vêm com texto em inglês, por isso são reescritos aqui
        const detalhes = Object.values(erro.errors).map((e) =>
            e.name === "CastError" ? `Valor inválido para o campo ${e.path}` : e.message
        );
        return res.status(400).json({ message: `Dados inválidos: ${detalhes.join("; ")}` });
    }

    if (erro instanceof mongoose.Error.StrictModeError) {
        return res.status(400).json({ message: `Campo não permitido: ${erro.path}` });
    }

    if (erro instanceof multer.MulterError) {
        if (erro.code === "LIMIT_FILE_SIZE") {
            return res.status(413).json({ message: "A capa deve ter no máximo 2 MB" });
        }
        return res.status(400).json({ message: "Envie apenas um arquivo, no campo 'capa'" });
    }

    // corpo da requisição com JSON mal formado (erro do express.json)
    if (erro.type === "entity.parse.failed") {
        return res.status(400).json({ message: "JSON inválido no corpo da requisição" });
    }

    // demais erros do cliente já identificados pelo Express, como corpo grande demais
    if (erro.status >= 400 && erro.status < 500) {
        return res.status(erro.status).json({ message: "Requisição inválida" });
    }

    console.error(erro);
    res.status(500).json({ message: "Erro interno do servidor" });
}

export default manipuladorDeErros;
