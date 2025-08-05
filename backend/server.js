const express = require('express');
const session = require('express-session');
const cors = require('cors');
const argon2 = require('argon2');
const pool = require('./db');

const app = express();

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));

app.use(express.json());

app.use(session({
    secret: 'segredinho123',
    resave: false,
    saveUninitialized: true,
    cookie: {
        secure: false,
        httpOnly: true,
        sameSite: 'lax'
    }
}));

app.get('/api/usuario', (req, res) => {
    res.json({ usuario: req.session.usuario || null });
});

app.post('/api/login', async (req, res) => {
    const { usuario, senha } = req.body;

    if (!usuario || !senha) {
        return res.status(400).json({ statSwal: 'error', erro: 'Usuário e/ou senha não informados' });
    }

    try {
        const [rows] = await pool.execute(
            'SELECT id, senha_hash FROM usuarios WHERE usuario = ?',
            [usuario]
        );

        if (rows.length === 0) {
            return res.status(401).json({ statSwal: 'error', erro: 'Usuário inexistente' });
        }

        const user = rows[0];
        const match = await argon2.verify(user.senha_hash, senha);

        if (!match) {
            return res.status(401).json({ statSwal: 'error', erro: 'Senha incorreta' });
        }

        req.session.regenerate((err) => {
            if (err) return res.status(500).json({ statSwal: 'error', erro: 'Erro ao iniciar sessão' });

            req.session.user_id = user.id;
            req.session.usuario = usuario;

            req.session.save(() => {
                res.status(200).json('foi-se');
            });
        });

    } catch (error) {
        console.error('Erro ao fazer login:', error);
        res.status(500).json({ statSwal: 'error', erro: 'Erro interno do servidor' });
    }
});

app.get('/api/check-auth', async (req, res) => {
    if (req.session.usuario) {
        res.json({ authenticated: true, user: req.session.usuario });
    } else {
        res.json({ authenticated: false });
    }
});


app.get('/api/get-users', async (req, res) => {

    if (req.session.usuario != 'luiz') return res.status(403).json({ statSwal: 'error', message: 'Você não possui permissão para utilizar essa função' });

    const [rows] = await pool.execute(
        'SELECT id, usuario FROM usuarios WHERE usuario != ?',
        ['luiz']
    )

    if (rows.length === 0) {
        return res.status(204).end();
    }

    return res.status(200).json({
        usersRow: rows
    });

});

app.post('/api/insert-user', async (req, res) => {

    if (req.session.usuario != 'luiz') return res.status(403).json({ statSwal: 'error', message: 'Você não possui permissão para utilizar essa função' });

    const { usuario, senha } = req.body;

    if (!usuario || !senha) {
        return res.status(400).json({ statSwal: 'error', message: 'Usuário e/ou senha não informados' });
    }

    senha = argon2.argon2id.hash(senha);

    await pool.execute(
        'INSERT INTO usuarios (usuario, senha_hash) VALUES (?, ?)',
        [
            usuario,
            senha
        ]
    );

    return res.status(200).json({ statSwal: 'success', message: 'Registro inserido com sucesso' });
});

app.listen(3000, () => console.log('API rodando em http://localhost:3000'));

