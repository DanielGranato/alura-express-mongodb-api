// o texto digitado pelo cliente vira parte de uma expressão regular,
// então os caracteres especiais perdem o significado e passam a valer como texto
function escapaRegex(texto) {
    return texto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export default escapaRegex;
