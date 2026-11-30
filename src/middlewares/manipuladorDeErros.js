import mongoose from "mongoose";

function manipuladorDeErros(erro, req, res, next) {
    // se a resposta já começou a ser enviada, o Express precisa encerrá-la
    if (res.headersSent) {
        return next(erro);
    }

    if (erro instanceof mongoose.Error.CastError) {
        return res.status(400).json({ message: `Valor inválido para o campo ${erro.path}` });
    }

    if (erro instanceof mongoose.Error.ValidationError) {
        const campos = Object.keys(erro.errors).join(", ");
        return res.status(400).json({ message: `Dados inválidos nos campos: ${campos}` });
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
