import pool from "../db.js";

export const getAllClients = async (req, res) => {
    if (!['f', 'a'].includes(req.session.tipo)) return res.status(403).json({ statSwal: 'error', message: 'Você não possui permissão para utilizar essa função' });

    try {
        const [rows] = await pool.execute(
            'SELECT id, cpf, nome, creditos, data_hora_alteracao FROM clientes'
        )

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Clientes não encontrados' });
        }

        const formattedRows = rows.map(row => ({
            ...row,
            creditos: 'R$ ' + (row.creditos / 100).toFixed(2).replace('.', ','),
            data_atualizado: new Date(row.data_hora_alteracao).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' }),
        }));

        return res.status(200).json({
            clientsRow: formattedRows
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Erro interno no servidor' });
    }
}

export const getClientsStats = async (req, res) => {
    if (!['f', 'a'].includes(req.session.tipo)) return res.status(403).json({ statSwal: 'error', message: 'Você não possui permissão para utilizar essa função' });

    try {
        const [rows] = await pool.execute('SELECT COUNT(*) AS quantClientes FROM clientes');

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Clientes não encontrados' });
        }

        const [rowsCreditos] = await pool.execute("SELECT SUM(creditos) AS quantCreditos FROM clientes WHERE creditos > 0");
        const [rowsPlacas] = await pool.execute("SELECT COUNT(*) AS quantPlacas FROM placas");

        return res.status(200).json({
            clientsCount: rows[0],
            creditsAmount: rowsCreditos[0],
            platesCount: rowsPlacas[0]
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Erro interno no servidor' });
    }
}


export const getCreditsByPlate = async (req, res) => {

    if (!['o', 'a'].includes(req.session.tipo)) return res.status(403).json({ statSwal: 'error', message: 'Você não possui permissão para utilizar essa função' });

    try {
        // const placa = req.params.plate;
        const identificador = req.params.identifier;

        // if (!placa) {
        //     return res.status(404).json({ message: 'Placa não informada' });
        // }

        if (!identificador) {
            return res.status(404).json({ message: 'Identificador não informado' });
        }

        // const [rows] = await pool.execute(
        //     `SELECT creditos, cpf FROM clientes INNER JOIN placas ON clientes.id = placas.id_cliente WHERE placas.placa = ?`,
        //     [
        //         placa
        //     ]
        // );

        const [rows] = await pool.execute(
            `SELECT 
                creditos, 
                cpf 
            FROM 
                clientes 
            INNER JOIN 
                placas 
            ON 
                clientes.id = placas.id_cliente
            INNER JOIN 
                entradas
            ON
                placas.placa = entradas.placa
            WHERE 
                entradas.identificador LIKE ?`,
            [
                identificador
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

export const insertClient = async (req, res) => {
    if (!['f', 'a'].includes(req.session.tipo)) return res.status(403).json({ statSwal: 'error', message: 'Você não possui permissão para utilizar essa função' });

    try {
        const { cpf, nome, creditos } = req.body;

        const creditosCentavos = creditos;

        if (!cpf) {
            return res.status(404).json({ message: 'CPF não informado' });
        }
        if (!nome) {
            return res.status(404).json({ message: 'Nome não informado' });
        }
        if (!creditosCentavos) {
            return res.status(404).json({ message: 'Créditos não informados' });
        }

        const [result] = await pool.execute(
            'INSERT INTO clientes (cpf, nome, creditos, responsavel_criacao, responsavel_ultima_alteracao) VALUES (?, ?, ?, ?, ?)',
            [
                cpf,
                nome,
                creditosCentavos,
                req.session.user_id,
                req.session.user_id
            ]
        );

        const novoId = result.insertId;

        return res.status(200).json({ id: novoId });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Erro interno no servidor' });
    }
}

export const insertClientPlates = async (req, res) => {
    if (!['f', 'a'].includes(req.session.tipo)) return res.status(403).json({ statSwal: 'error', message: 'Você não possui permissão para utilizar essa função' });

    try {
        const { placas, idCliente } = req.body;

        if (placas.length == 0) {
            return res.status(404).json({ message: 'Placas não informadas' });
        }
        if (!idCliente) {
            return res.status(404).json({ message: 'Usuário não informado' });
        }


        const insertedIds = [];

        for (const p of placas) {
            const [result] = await pool.execute(
                'INSERT INTO placas (id_cliente, id_categoria, placa, criado_por) VALUES (?, ?, ?, ?)',
                [
                    idCliente,
                    parseInt(p.categoria, 10),
                    p.placa,
                    req.session.user_id
                ]
            );

            insertedIds.push(result.insertId);
        }

        return res.status(200).json({ insertedIds });


    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Erro interno no servidor' });
    }
}

export const reduceCredits = async (req, res) => {
    if (!['o', 'a'].includes(req.session.tipo)) return res.status(403).json({ statSwal: 'error', message: 'Você não possui permissão para utilizar essa função' });

    try {
        const cpfCliente = req.params.cpf;

        const { credits } = req.body;

        if (!cpfCliente) {
            return res.status(404).json({ message: 'Cliente não informado' });
        }
        if (!credits) {
            return res.status(404).json({ message: 'Quantidade de créditos não informada' });
        }

        await pool.execute('UPDATE clientes SET creditos = creditos - ? WHERE cpf = ?', [
            credits,
            cpfCliente
        ]);

        return res.status(200).end();

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Erro interno no servidor' });
    }
}