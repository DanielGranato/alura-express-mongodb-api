import { rateLimit } from "express-rate-limit";

const limitadorDeRequisicoes = rateLimit({
    windowMs: 15 * 60 * 1000, // janela de 15 minutos
    limit: 100, // máximo de requisições por IP em cada janela
    standardHeaders: "draft-8", // informa o limite nos cabeçalhos RateLimit
    legacyHeaders: false, // desativa os cabeçalhos antigos X-RateLimit-*
    // o status padrão ao exceder o limite é 429 (Too Many Requests)
    message: { message: "Muitas requisições. Tente novamente mais tarde" }
});

export default limitadorDeRequisicoes;
