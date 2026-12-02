import mongoose from "mongoose";
import { autorSchema } from "./Autor.js";


const livroSchema = new mongoose.Schema ({
    id: { type: mongoose.Schema.Types.ObjectId },
    titulo: {
        type: String,
        required: [true, "O título é obrigatório"],
        trim: true,
        maxlength: [150, "O título deve ter no máximo 150 caracteres"]
    },
    editora: {
        type: String,
        trim: true,
        maxlength: [100, "A editora deve ter no máximo 100 caracteres"]
    },
    preco: { type: Number, min: [0, "O preço não pode ser negativo"] },
    paginas: {
        type: Number,
        min: [1, "O livro precisa ter pelo menos 1 página"],
        validate: {
            validator: Number.isInteger,
            message: "O número de páginas deve ser inteiro"
        }
    },
    autor: autorSchema,
    // preenchido somente pela rota de upload
    capa: {
        url: { type: String },
        caminho: { type: String }
    }
// strict "throw": campos que não existem no schema geram erro, em vez de serem descartados
}, { versionKey: false, strict: "throw" });

const livro = mongoose.model("livros", livroSchema);

export default livro;
