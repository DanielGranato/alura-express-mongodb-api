import { randomUUID } from "crypto";
import supabase from "../config/supabase.js";

const bucket = () => supabase.storage.from(process.env.SUPABASE_BUCKET);

async function enviarCapa(conteudo, { extensao, tipo }) {
    // nome gerado pela API, sem usar o nome do arquivo enviado pelo cliente
    const caminho = `livros/${randomUUID()}.${extensao}`;

    const { error } = await bucket().upload(caminho, conteudo, { contentType: tipo });
    if (error) {
        throw new Error("Falha ao enviar a capa ao Supabase", { cause: error });
    }

    const { data } = bucket().getPublicUrl(caminho);
    return { url: data.publicUrl, caminho };
}

// uma falha aqui deixa um arquivo sobrando, mas não deve derrubar a requisição
async function removerCapa(caminho) {
    try {
        const { error } = await bucket().remove([caminho]);
        if (error) {
            throw error;
        }
    } catch (erro) {
        console.error(`Não foi possível remover a capa ${caminho}`, erro);
    }
}

export { enviarCapa, removerCapa };
