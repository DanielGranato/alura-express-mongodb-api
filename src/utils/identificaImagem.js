// o tipo informado pelo cliente pode ser falso, por isso conferimos o início do arquivo
function identificaImagem(conteudo) {
    const comecaCom = (bytes, posicao = 0) =>
        conteudo.subarray(posicao, posicao + bytes.length).equals(Buffer.from(bytes));

    if (comecaCom([0xff, 0xd8, 0xff])) {
        return { extensao: "jpg", tipo: "image/jpeg" };
    }
    if (comecaCom([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
        return { extensao: "png", tipo: "image/png" };
    }
    if (comecaCom([...Buffer.from("RIFF")]) && comecaCom([...Buffer.from("WEBP")], 8)) {
        return { extensao: "webp", tipo: "image/webp" };
    }
    return null;
}

export default identificaImagem;
