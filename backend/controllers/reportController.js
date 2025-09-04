import pool from "../db.js";
import { formatarData } from "./utils.js";

export const getEntryReport = async (req, res) => {
    if (!req.session.usuario) return res.status(403).json({ statSwal: 'error', message: 'Você não possui permissão para utilizar essa função' });

    const { periodo, periodoMax } = req.query;

    if (!periodo) {
        return res.status(400).json({ statSwal: 'error', message: 'Período Inicial não informado' });
    }

    if (!periodoMax) {
        return res.status(400).json({ statSwal: 'error', message: 'Período Final não informado' });
    }

    try {
        const date = new Date(periodo);

        const offsetDate = new Date(date.getTime() - (date.getTimezoneOffset() * 60000));

        const periodoFormatado = offsetDate.toISOString().slice(0, 19).replace("T", " ");

        console.log(periodoFormatado);

        const [rows] = await pool.execute(

            'SELECT entradas.id, entradas.placa, data_hora, entradas.ativo, categorias.nome, usuarios.usuario ' +
            'FROM entradas ' +
            'INNER JOIN categorias ON entradas.categoria = categorias.id ' +
            'INNER JOIN usuarios ON entradas.responsavel_entrada = usuarios.id ' +
            'WHERE entradas.data_hora BETWEEN ? AND DATE_ADD(?, INTERVAL ? DAY)',
            [
                periodoFormatado,
                periodoFormatado,
                periodoMax
            ]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Dados não encontrados' });
        }

        const formattedRows = rows.map(row => ({
            id: row.id,
            placa: row.placa,
            categoria: row.nome,
            realizou_saida: row.ativo == 's' ? 'Sim' : 'Não',
            data_hora: formatarData(row.data_hora),
            responsavel_entrada: row.usuario,
        }));

        return res.status(200).json({
            reportRow: formattedRows
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Erro interno no servidor' });
    }
}

export const getExitReport = async (req, res) => {
    return;
}

export const getClientReport = async (req, res) => {
    return;
}