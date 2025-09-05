import pool from "../db.js";
import { formatarData } from "./utils.js";

export const getEntryReport = async (req, res) => {
    if (!req.session.usuario) return res.status(403).json({ statSwal: 'error', message: 'Você não possui permissão para utilizar essa função' });

    const { periodo, periodoMax, periodoDia } = req.query;

    if (!periodo) {
        return res.status(400).json({ statSwal: 'error', message: 'Período Inicial não informado' });
    }

    if (!periodoMax) {
        return res.status(400).json({ statSwal: 'error', message: 'Período Final não informado' });
    }

    const queryParams = [periodo, periodo, periodoMax];

    let timeConditions = '';

    if (periodoDia) {
        switch (periodoDia) {
            case 'manha':
                timeConditions = 'AND TIME(entradas.data_hora) >= "06:00:00" AND TIME(entradas.data_hora) < "12:00:00"';
                break;
            case 'tarde':
                timeConditions = 'AND TIME(entradas.data_hora) >= "12:00:00" AND TIME(entradas.data_hora) < "18:00:00"';
                break;
            case 'noite':
                timeConditions = 'AND TIME(entradas.data_hora) >= "18:00:00" AND TIME(entradas.data_hora) <= "23:59:59"';
                break;
        }
    }

    try {
        const [rows] = await pool.execute(

            `SELECT 
                entradas.id,
                entradas.placa, 
                data_hora, 
                entradas.ativo, 
                categorias.nome, 
                usuarios.usuario 
            FROM 
                entradas 
            INNER JOIN 
                categorias 
            ON 
                entradas.categoria = categorias.id 
            INNER JOIN 
                usuarios 
            ON 
                entradas.responsavel_entrada = usuarios.id 
            WHERE 
                entradas.data_hora BETWEEN ? AND DATE_ADD(?, INTERVAL ? DAY)
                ${timeConditions}
                `,
            queryParams
        );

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