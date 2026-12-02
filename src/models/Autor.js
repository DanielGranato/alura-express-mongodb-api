import mongoose from "mongoose";

const autorSchema = new mongoose.Schema({
    id: { type: mongoose.Schema.Types.ObjectId },
    nome: {
        type: String,
        required: [true, "O nome do autor é obrigatório"],
        trim: true,
        minlength: [2, "O nome do autor deve ter pelo menos 2 caracteres"],
        maxlength: [100, "O nome do autor deve ter no máximo 100 caracteres"]
    },
    nacionalidade: {
        type: String,
        trim: true,
        maxlength: [60, "A nacionalidade deve ter no máximo 60 caracteres"]
    }
// strict "throw": campos que não existem no schema geram erro, em vez de serem descartados
}, { versionKey: false, strict: "throw" });

const autor = mongoose.model("autores", autorSchema);

export { autor, autorSchema };
