import { verify } from 'argon2';
import jwt from 'jsonwebtoken';
import pool from "../db.js";

const { sign } = jwt;


export const checkAuth = (req, res) => {
    try {
        if (req.session.usuario) {
            return res.json({
                authenticated: true,
                user: req.session.usuario,
                tipo: req.session.tipo
            });
        } else {
            return res.json({ authenticated: false });
        }
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Erro interno no servidor" });
    }
};

export const getTokens = (req, res) => {
    try {
        if (req.session.usuario && req.session.tokenCameraEntrada && req.session.tokenCameraSaida) {
            return res.json({
                tokenEntrada: req.session.tokenCameraEntrada,
                tokenSaida: req.session.tokenCameraSaida
            });
        } else {
            return res.status(401).json({
                message: "O usuário não possui acesso à essa funcionalidade"
            });
        }
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Erro interno no servidor" });
    }
};

export const logout = (req, res) => {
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
}

export const login = async (req, res) => {
    const { usuario, senha } = req.body;

    if (!usuario || !senha) {
        return res.status(400).json({ statSwal: 'error', erro: 'Usuário e/ou senha não informados' });
    }

    try {
        const [rows] = await pool.execute(
            `SELECT id, senha_hash, tipo FROM usuarios WHERE usuario = ? AND ativo = 's'`,
            [usuario]
        );

        if (rows.length === 0) {
            return res.status(401).json({ statSwal: 'error', erro: 'Usuário e/ou Senha incorretos' });
        }

        const user = rows[0];
        const match = await verify(user.senha_hash, senha);

        if (!match) {
            return res.status(401).json({ statSwal: 'error', erro: 'Usuário e/ou Senha incorretos' });
        }

        req.session.regenerate((err) => {
            if (err) return res.status(500).json({ statSwal: 'error', erro: 'Erro ao iniciar sessão' });

            req.session.user_id = user.id;
            req.session.usuario = usuario;
            req.session.tipo = user.tipo;

            

            const payload = {
                userId: user.id,
                usuario: usuario,
                tipo: user.tipo
            };

            if (['o', 'a'].includes(user.tipo)) {
                const tokenCameraEntrada = sign(payload, process.env.TOKEN_ENTRADA, { expiresIn: '5h' });
                const tokenCameraSaida = sign(payload, process.env.TOKEN_SAIDA, { expiresIn: '5h' });

                req.session.tokenCameraEntrada = tokenCameraEntrada;
                req.session.tokenCameraSaida = tokenCameraSaida;
            }


            req.session.save(() => {
                res.status(200).json({ tipoUsuario: user.tipo, message: 'Login bem-sucedido', token: crypto.randomUUID() });;
            });
        });

    } catch (error) {
        console.error('Erro ao fazer login:', error);
        res.status(500).json({ statSwal: 'error', erro: 'Erro interno do servidor' });
    }
}