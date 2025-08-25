import pool from "../db.js";

export const getAllCategories = async (req, res) => {
    if (!['f', 'a'].includes(req.session.tipo)) return res.status(403).json({ statSwal: 'error', message: 'Você não possui permissão para utilizar essa função' });

    try {
        const [rows] = await pool.execute(
            'SELECT id, nome FROM categorias ORDER BY nome'
        )

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Categorias não encontrados' });
        }

        return res.status(200).json({
            categoriesRows: rows
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Erro interno no servidor' });
    }
}