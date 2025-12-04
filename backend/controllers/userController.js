import pool from "../db.js";
import { hash, argon2id } from 'argon2';

export const getUser = (req, res) => {
    try {
        return res.json({ usuario: req.session.usuario || null });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Erro interno no servidor" });
    }
};

export const getAllUsers = async (req, res) => {
    if (req.session.usuario != 'luiz') return res.status(403).json({ statSwal: 'error', message: 'Você não possui permissão para utilizar essa função' });

    try {
        const [rows] = await pool.execute(
            'SELECT id, usuario, data_criado, data_atualizado, tipo, ativo FROM usuarios WHERE usuario != ?',
            ['luiz']
        )

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Usuário não encontrado' });
        }

        const formattedRows = rows.map(row => ({
            ...row,
            tipo: row.tipo == 'o' ? 'Operador' : 'Financeiro',
            ativo: row.ativo == 's' ? 'Sim' : 'Não',
            data_criado: new Date(row.data_criado).toLocaleString('pt-BR'),
            data_atualizado: new Date(row.data_atualizado).toLocaleString('pt-BR'),
        }));

        return res.status(200).json({
            usersRow: formattedRows
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Erro interno no servidor' });
    }
}

export const getUserById = async (req, res) => {
    if (req.session.usuario != 'luiz') return res.status(403).json({ statSwal: 'error', message: 'Você não possui permissão para utilizar essa função' });

    try {
        const id = req.params.id;
        const [rows] = await pool.execute('SELECT tipo, usuario FROM usuarios WHERE id = ?', [id]);


        if (rows.length === 0) {
            return res.status(404).json({ message: 'Usuário não encontrado' });
        }

        return res.status(200).json(rows[0]);

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Erro interno no servidor' });
    }
}

export const getUsersStats = async (req, res) => {
    if (req.session.usuario != 'luiz') return res.status(403).json({ statSwal: 'error', message: 'Você não possui permissão para utilizar essa função' });

    try {
        const [rows] = await pool.execute('SELECT COUNT(*) AS quantUsuarios FROM usuarios');


        if (rows.length === 0) {
            return res.status(404).json({ message: 'Usuários não encontrados' });
        }

        const [rowsActive] = await pool.execute("SELECT COUNT(*) AS quantAtivos FROM usuarios WHERE ativo = 's'");
        const [rowsInactive] = await pool.execute("SELECT COUNT(*) AS quantInativos FROM usuarios WHERE ativo = 'n'");

        return res.status(200).json({
            usersCount: rows[0],
            activesCount: rowsActive[0],
            inactivesCount: rowsInactive[0]
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Erro interno no servidor' });
    }
}

export const insertUser = async (req, res) => {

    if (req.session.tipo != 'a') return res.status(403).json({ statSwal: 'error', message: 'Você não possui permissão para utilizar essa função' });

    try {

        const { usuario, senha, tipo } = req.body;

        if (!usuario) {
            return res.status(400).json({ statSwal: 'error', message: 'Usuário não informado' });
        }
        if (!senha) {
            return res.status(400).json({ statSwal: 'error', message: 'Senha não informada' });
        }
        if (!tipo || !['o', 'f'].includes(tipo)) {
            return res.status(400).json({ statSwal: 'error', message: 'Tipo de Usuário não informado' });
        }

        const [usuariosExistentes] = await pool.execute('SELECT id FROM usuarios WHERE usuario = ?', [usuario]);

        if (usuariosExistentes.length > 0) {
            return res.status(409).json({ statSwal: 'error', message: 'Este nome de usuário já está em uso.' });
        }
        
        const senhaHash = await hash(senha, { type: argon2id });

        await pool.execute(
            'INSERT INTO usuarios (usuario, senha_hash, tipo) VALUES (?, ?, ?)',
            [
                usuario,
                senhaHash,
                tipo
            ]
        );

        return res.status(200).end();
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Erro interno no servidor' });
    }
}


export const deactivateUser = async (req, res) => {

    if (req.session.usuario != 'luiz') return res.status(403).json({ statSwal: 'error', message: 'Você não possui permissão para utilizar essa função' });


    try {
        const id = req.params.id;


        if (!id) {
            return res.status(400).json({ statSwal: 'error', message: 'Usuário não informado' });
        }
        await pool.execute("UPDATE usuarios SET ativo = 'n' WHERE id = ?", [id]);

        return res.status(200).end();
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Erro interno no servidor' });
    }
}

export const activateUser = async (req, res) => {

    if (req.session.usuario != 'luiz') return res.status(403).json({ statSwal: 'error', message: 'Você não possui permissão para utilizar essa função' });


    try {
        const id = req.params.id;

        if (!id) {
            return res.status(400).json({ statSwal: 'error', message: 'Usuário não informado' });
        }
        await pool.execute("UPDATE usuarios SET ativo = 's' WHERE id = ?", [id]);

        return res.status(200).end();
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Erro interno no servidor' });
    }
}

export const updateUser = async (req, res) => {
    if (req.session.usuario != 'luiz') return res.status(403).json({ statSwal: 'error', message: 'Você não possui permissão para utilizar essa função' });

    try {
        const id = req.params.id;

        if (!id) {
            return res.status(400).json({ statSwal: 'error', message: 'Usuário não informado' });
        }

        const { senha, tipo } = req.body;

        if (senha && senha.trim() != '') {
            const senhaHash = await hash(senha, { type: argon2id });
            await pool.execute("UPDATE usuarios SET senha_hash = ? WHERE id = ?", [senhaHash, id]);
        }

        if (tipo) {
            await pool.execute("UPDATE usuarios SET tipo = ? WHERE id = ?", [tipo, id]);
        }

        return res.status(200).end();

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Erro interno no servidor' });
    }
}