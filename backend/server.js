import express, { json } from 'express';
import session from 'express-session';
import cors from 'cors';
import { verify, hash, argon2id } from 'argon2';
import pool from './db.js';
import jwt from 'jsonwebtoken';

const app = express();

const { sign } = jwt;

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));

app.use(json());

app.use(session({
    secret: 'segredinho123',
    resave: false,
    saveUninitialized: true,
    cookie: {
        secure: false,
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 5 * 60 * 60 * 1000
    }
}));

function getDataHoraAtual() {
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

/**
 * 
 * 
 * GETS 
 * 
 * 
 */

app.get('/api/usuario', (req, res) => {
    try {
        return res.json({ usuario: req.session.usuario || null });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Erro interno no servidor' });
    }
});

app.get('/api/check-auth', async (req, res) => {

    try {
        if (req.session.usuario) {
            return res.json({ authenticated: true, user: req.session.usuario, tipo: req.session.tipo });
        } else {
            return res.json({ authenticated: false });
        }
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Erro interno no servidor' });
    }
});

app.get('/api/get-tokens', async (req, res) => {
    try {
        if (req.session.usuario && req.session.tokenCameraEntrada && req.session.tokenCameraSaida) {
            return res.json({
                tokenEntrada: req.session.tokenCameraEntrada,
                tokenSaida: req.session.tokenCameraSaida
            });
        } else {
            return res.status(401).json({
                message: 'O usuário não possui acesso à essa funcionalidade'
            });
        }

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Erro interno no servidor' });
    }
});

app.get('/api/get-users', async (req, res) => {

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
            data_criado: new Date(row.data_criado).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' }),
            data_atualizado: new Date(row.data_atualizado).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' }),
        }));

        return res.status(200).json({
            usersRow: formattedRows
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Erro interno no servidor' });
    }
});

app.get('/api/get-user/:id', async (req, res) => {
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
})

app.get('/api/get-users-stats', async (req, res) => {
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
})

app.get('/api/logout', async (req, res) => {
    try {
        req.session.destroy((err) => {
            if (err) {
                console.log(err);
                return res.status(500).send('Erro ao fazer logout');
            }
            return res.status(200).end();
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Erro interno no servidor' });
    }
})

/**
 * 
 * 
 * POSTS
 * 
 * 
 */


app.post('/api/login', async (req, res) => {
    const { usuario, senha } = req.body;

    if (!usuario || !senha) {
        return res.status(400).json({ statSwal: 'error', erro: 'Usuário e/ou senha não informados' });
    }

    try {
        const [rows] = await pool.execute(
            'SELECT id, senha_hash, tipo FROM usuarios WHERE usuario = ?',
            [usuario]
        );

        if (rows.length === 0) {
            return res.status(401).json({ statSwal: 'error', erro: 'Usuário inexistente' });
        }

        const user = rows[0];
        const match = await verify(user.senha_hash, senha);

        if (!match) {
            return res.status(401).json({ statSwal: 'error', erro: 'Senha incorreta' });
        }

        req.session.regenerate((err) => {
            if (err) return res.status(500).json({ statSwal: 'error', erro: 'Erro ao iniciar sessão' });

            req.session.user_id = user.id;
            req.session.usuario = usuario;
            req.session.tipo = user.tipo;

            const payload = {
                userId: user.id,
                usuario: user.usuario,
                tipo: user.tipo
            };

            if (['o', 'a'].includes(user.tipo)) {
                const tokenCameraEntrada = sign(payload, process.env.TOKEN_ENTRADA, { expiresIn: '5h' });
                const tokenCameraSaida = sign(payload, process.env.TOKEN_SAIDA, { expiresIn: '5h' });

                req.session.tokenCameraEntrada = tokenCameraEntrada;
                req.session.tokenCameraSaida = tokenCameraSaida;
            }


            req.session.save(() => {
                res.status(200).json({ statSwal: 'success', message: 'Login bem-sucedido', token: crypto.randomUUID() });;
            });
        });

    } catch (error) {
        console.error('Erro ao fazer login:', error);
        res.status(500).json({ statSwal: 'error', erro: 'Erro interno do servidor' });
    }
});

app.post('/api/insert-user', async (req, res) => {

    if (req.session.tipo != 'luiz') return res.status(403).json({ statSwal: 'error', message: 'Você não possui permissão para utilizar essa função' });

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
    try {
        senhaHash = await hash(senha, { type: argon2id });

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
});

app.post('/api/insert-entry', async (req, res) => {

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
});

/**
 * 
 * 
 * PUTS 
 * 
 * 
 */

app.put('/api/deactivate-user/:id', async (req, res) => {

    if (req.session.usuario != 'luiz') return res.status(403).json({ statSwal: 'error', message: 'Você não possui permissão para utilizar essa função' });

    const id = req.params.id;


    if (!id) {
        return res.status(400).json({ statSwal: 'error', message: 'Usuário não informado' });
    }
    try {
        await pool.execute("UPDATE usuarios SET ativo = 'n' WHERE id = ?", [id]);

        return res.status(200).end();
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Erro interno no servidor' });
    }
})

app.put('/api/activate-user/:id', async (req, res) => {

    if (req.session.usuario != 'luiz') return res.status(403).json({ statSwal: 'error', message: 'Você não possui permissão para utilizar essa função' });

    const id = req.params.id;

    if (!id) {
        return res.status(400).json({ statSwal: 'error', message: 'Usuário não informado' });
    }
    try {
        await pool.execute("UPDATE usuarios SET ativo = 's' WHERE id = ?", [id]);

        return res.status(200).end();
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Erro interno no servidor' });
    }
})

app.put('/api/update-user/:id', async (req, res) => {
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
})


app.listen(3000, () => console.log('API rodando em http://localhost:3000'));

