import pool from "../db.js";

export const getCreditsByPlate = async (req, res) => {

    if (!['o', 'a'].includes(req.session.tipo)) return res.status(403).json({ statSwal: 'error', message: 'Você não possui permissão para utilizar essa função' });

    try {
        const placa = req.params.plate;

        if (!placa) {
            return res.status(404).json({ message: 'Placa não informada' });
        }

        const [rows] = await pool.execute(
            `SELECT creditos, cpf FROM clientes INNER JOIN placas ON clientes.id = placas.id_cliente WHERE placas.placa = ?`,
            [
                placa
            ]
        );

        if (rows.length == 0) {
            return res.status(404).json({ message: 'Não há clientes vinculados à essa placa' });
        }

        const quantCreditos = rows[0].creditos;
        const cpfCliente = rows[0].cpf;

        return res.status(200).json({
            creditos: quantCreditos,
            cpf: cpfCliente
        });


    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Erro interno no servidor' });
    }

}

