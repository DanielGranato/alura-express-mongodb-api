import multer from "multer";

const uploadDeCapa = multer({
    // o arquivo fica na memória e segue direto para o Supabase, sem gravar em disco
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 2 * 1024 * 1024, // 2 MB
        files: 1,
        fields: 0
    }
}).single("capa");

export default uploadDeCapa;
