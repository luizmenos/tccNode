import { getDataHoraAtual } from "./utils.js";


export const insertEntry = async (req, res) => {

    if (!['o', 'a'].includes(req.session.tipo)) return res.status(403).json({ statSwal: 'error', message: 'Você não possui permissão para utilizar essa função' });

    const { placa, tipoVeiculo } = req.body;

    if (!placa) {
        return res.status(400).json({ statSwal: 'error', message: 'Placa não informada' });
    }
    if (!tipoVeiculo) {
        return res.status(400).json({ statSwal: 'error', message: 'Tipo do Veículo não informado' });
    }

    let categoriaVeiculo = '';

    try {
        const identificadorPlaca = crypto.randomUUID();

        const horarioAgora = getDataHoraAtual();

        if (tipoVeiculo == 'Carro') categoriaVeiculo = 1; else categoriaVeiculo = 2;

        await pool.execute(
            'INSERT INTO entradas (placa, categoria, identificador) VALUES (?, ?, ?)',
            [
                placa,
                categoriaVeiculo,
                identificadorPlaca
            ]
        );

        return res.status(200).json({ uuid: identificadorPlaca, placa: placa, horario: horarioAgora });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Erro interno no servidor' });
    }
}