import mongoose from "mongoose";
import { autorSchema } from "./Autor.js";


const livroSchema = new mongoose.Schema ({
    id: { type: mongoose.Schema.Types.ObjectId },
    titulo: { type: String, required: [true, "O título é obrigatório"], trim: true },
    editora: { type: String, trim: true },
    preco: { type: Number, min: [0, "O preço não pode ser negativo"] },
    paginas: { type: Number, min: [1, "O livro precisa ter pelo menos 1 página"] },
    autor: autorSchema
}, { versionKey: false });

const livro = mongoose.model("livros", livroSchema);

export default livro;
