import pool from "../db.js";

export const insertTransaction = async (req, res) => {

    if (!req.session.usuario) return res.status(403).json({ statSwal: 'error', message: 'Você não possui permissão para utilizar essa função' });

    const { idCliente, valor, tipo } = req.body;
    const idResponsavel = req.session.user_id;

    if (!idCliente) {
        return res.status(400).json({ statSwal: 'error', message: 'Cliente não informado' });
    }
    if (!idResponsavel) {
        return res.status(400).json({ statSwal: 'error', message: 'Responsável não informado' });
    }
    if (!valor) {
        return res.status(400).json({ statSwal: 'error', message: 'Valor não informado' });
    }
    if (!tipo) {
        return res.status(400).json({ statSwal: 'error', message: 'Tipo de Transação não informado' });
    }

    try {
        await pool.execute(`
                            INSERT INTO 
                                transacoes
                                (
                                    id_cliente,
                                    responsavel,
                                    valor, 
                                    tipo
                                )
                            VALUES
                                (
                                    ?,
                                    ?,
                                    ?,
                                    ?
                                )
            `,
            [
                idCliente,
                idResponsavel,
                valor,
                tipo
            ]
        );

        return res.status(200).end();
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Erro interno no servidor' });
    }
}
