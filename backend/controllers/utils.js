export function getDataHoraAtual() {
    const agora = new Date();

    return agora.toLocaleString("pt-BR", {
        timeZone: "America/Sao_Paulo",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
    }).replace(",", "");
}

export function calcularPrecoEstacionamento(entrada, saida, valorBloco, {
    minutosPorBloco = 180,   // 3h
    carenciaMin = 15,         // minutos grátis 
    minimo = 2,              // MINIMO 2 REAUZES
    tetoDiario = null        // VALOR MAXIMO POR DIA. N QUERO
} = {}) {
    const tEntrada = new Date(entrada).getTime();
    const tSaida = new Date(saida).getTime();

    if (isNaN(tEntrada) || isNaN(tSaida) || tSaida <= tEntrada) return 0;

    const diffMin = Math.max(0, Math.round((tSaida - tEntrada) / 60000) - carenciaMin);
    let preco = (valorBloco / minutosPorBloco) * diffMin;

    // aplica mínimo e teto diário
    if (minimo) preco = Math.max(preco, minimo);
    if (tetoDiario) {
        const dias = Math.ceil((tSaida - tEntrada) / (24 * 60 * 60 * 1000));
        preco = Math.min(preco, tetoDiario * dias);
    }

    return preco;
}
