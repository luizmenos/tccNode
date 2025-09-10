import pool from "../db.js";

export const getVacancies = async (req, res) => {
    try {

        const [rows] = await pool.execute(`
                                            SELECT 
                                                *
                                            FROM 
                                                entradas 
                                            WHERE 
                                                ativo = 's'
            `);

        return res.status(200).json({
            ocupadas: rows.length
        })
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Erro interno no servidor' });
    }
}

export const getVacancyForecast = async (req, res) => {
    try {
        const [tempoRows] = await pool.execute(`
                                                SELECT 
                                                    AVG(TIMESTAMPDIFF(MINUTE, e.data_hora, s.horario_saida)) AS tempo_medio_min
                                                FROM 
                                                    entradas e
                                                JOIN 
                                                    saidas s ON s.id_entrada = e.id
                                                WHERE 
                                                    e.ativo = 'n'
    `);

        const tempoMedio = parseInt(tempoRows[0].tempo_medio_min) ?? 30;

        const [ativos] = await pool.execute(`
                                            SELECT 
                                                id, 
                                                data_hora 
                                            FROM 
                                                entradas 
                                            WHERE 
                                                ativo = 's'
    `);

        const now = new Date();
        const previsaoMinutos = Number(req.query.min ?? 15);

        const futuros = ativos.filter(e => {
            const entrada = new Date(e.data_hora);
            const saidaPrevista = new Date(entrada.getTime() + tempoMedio * 60000);
            return saidaPrevista <= new Date((now.getTime() - 3 * 60 * 60 * 1000) + previsaoMinutos * 60000);
        });

        const [ocupadasRow] = await pool.execute(`
                                                SELECT 
                                                    COUNT(*) as ocupadas 
                                                FROM 
                                                    entradas 
                                                WHERE 
                                                    ativo = 's'
        `);

        const ocupadas = ocupadasRow[0].ocupadas;
        const TOTAL = 150;

        return res.status(200).json({
            agora: TOTAL - ocupadas,
            em: previsaoMinutos,
            disponiveisPrevistos: TOTAL - ocupadas + futuros.length,
            tempoMedio
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Erro interno no servidor' });
    }
};