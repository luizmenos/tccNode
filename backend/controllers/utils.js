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

export function formatarData(data) {
    const pad = (n) => String(n).padStart(2, "0");

    return `${pad(data.getUTCDate())}/${pad(data.getUTCMonth() + 1)}/${data.getUTCFullYear()} ` +
        `${pad(data.getUTCHours())}:${pad(data.getUTCMinutes())}:${pad(data.getUTCSeconds())}`;
}

export function calcularPrecoEstacionamento(entrada, saida, valorBloco, {
    minutosPorBloco = 240,   // 4h
    carenciaMin = 15,         // minutos grátis 
    minimo = 1,              // MINIMO 1 REAUZES
    tetoDiario = null        // VALOR MAXIMO POR DIA. N QUERO
} = {}) {
    const tEntrada = new Date(entrada).getTime();
    const tSaida = new Date(saida).getTime();

    if (isNaN(tEntrada) || isNaN(tSaida) || tSaida <= tEntrada) return 0;

    const totalMin = Math.round((tSaida - tEntrada) / 60000);
    if (totalMin <= carenciaMin) {
        return 0;
    }

    const diffMin = totalMin - carenciaMin;

    let preco = (valorBloco / minutosPorBloco) * diffMin;

    // aplica mínimo e teto diário
    if (minimo) preco = Math.max(preco, minimo);
    if (tetoDiario) {
        const dias = Math.ceil((tSaida - tEntrada) / (24 * 60 * 60 * 1000));
        preco = Math.min(preco, tetoDiario * dias);
    }

    return Math.round(preco * 100);
}
