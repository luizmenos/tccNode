import { getDataHoraAtual, calcularPrecoEstacionamento, formatarData } from "./utils.js";
import pool from "../db.js";
import { v7 as uuidv7 } from 'uuid';
import fs from "fs";
import path from "path";
import format from 'date-format';

export const insertEntry = async (req, res) => {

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

        const [rowsAtivo] = await pool.execute(
            `SELECT id FROM entradas WHERE placa = ? AND DATE(data_hora) >= DATE(NOW()) AND ativo = 's'`,
            [
                placa
            ]
        );

        if (rowsAtivo.length > 0) {
            return res.status(400).json({ message: 'A placa informada ainda possui uma entrada ativa' });
        }

        const identificadorPlaca = uuidv7();

        const horarioAgora = getDataHoraAtual();

        if (tipoVeiculo == 'Carro') categoriaVeiculo = 1; else categoriaVeiculo = 2;

        await pool.execute(
            'INSERT INTO entradas (placa, categoria, identificador, responsavel_entrada) VALUES (?, ?, ?, ?)',
            [
                placa,
                categoriaVeiculo,
                identificadorPlaca,
                req.session.user_id
            ]
        );

        return res.status(200).json({ uuid: identificadorPlaca, placa: placa, horario: horarioAgora });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Erro interno no servidor' });
    }
}

export const insertExit = async (req, res) => {

    if (!['o', 'a'].includes(req.session.tipo)) return res.status(403).json({ statSwal: 'error', message: 'Você não possui permissão para utilizar essa função' });

    const { identificadorPlaca } = req.body;

    if (!identificadorPlaca) {
        return res.status(400).json({ statSwal: 'error', message: 'Identificador da placa não informado. Favor ler o QRcode presente no ticket' });
    }

    try {
        const [rowEntrada] = await pool.execute(
            `SELECT 
                entradas.id, 
                data_hora, 
                categoria, 
                valor, 
                placa 
            FROM 
                entradas 
            INNER JOIN 
                categorias 
            ON 
                entradas.categoria = categorias.id 
            WHERE 
                identificador = ? 
            /* AND 
                 DATE(data_hora) = DATE(NOW())  */
            AND 
                ativo = 's' 
            ORDER BY 
                entradas.id DESC 
            LIMIT 1`,
            [
                identificadorPlaca
            ]
        );

        if (rowEntrada.length == 0) {
            return res.status(404).json({ message: 'O veículo informado não possui entrada no sistema.' });
        }

        const entrada = rowEntrada[0].data_hora;
        const saida = new Date();
        saida.setHours(saida.getHours() - 3);
        const valorCategoria = rowEntrada[0].valor / 100;
        const placa = rowEntrada[0].placa;

        const preco = calcularPrecoEstacionamento(
            entrada,
            saida,
            valorCategoria
        );

        await pool.execute(
            `UPDATE entradas SET ativo = 'n' WHERE id = ?`,
            [rowEntrada[0].id]
        );

        const [result] = await pool.execute(
            `INSERT INTO saidas (id_entrada, valor_total) VALUES (?, ?)`,
            [
                rowEntrada[0].id,
                preco
            ]
        );

        return res.status(200).json({
            placa,
            entrada,
            saida: getDataHoraAtual(),
            valor: preco,
            insertedId: result.insertId
        });


    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Erro interno no servidor' });
    }

}

export const updateExit = async (req, res) => {

    if (!['o', 'a'].includes(req.session.tipo)) return res.status(403).json({ statSwal: 'error', message: 'Você não possui permissão para utilizar essa função' });

    const idSaida = req.params.id;

    const { metodoPagamento, valorPago } = req.body;

    if (!idSaida) {
        return res.status(400).json({ statSwal: 'error', message: 'Id da saída não informado.' });
    }

    if (!metodoPagamento) {
        return res.status(400).json({ statSwal: 'error', message: 'Método de pagamento não informado.' });
    }

    if (!valorPago) {
        return res.status(400).json({ statSwal: 'error', message: 'Valor pago não informado.' });
    }

    try {
        await pool.execute('UPDATE saidas SET forma_pagamento = ?, valor_pago = ? WHERE id = ?',
            [
                metodoPagamento,
                valorPago,
                idSaida
            ]
        );

        return res.status(200).end();
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Erro interno no servidor' });
    }
}

export const saveImage = async (req, res) => {

    if (!['o', 'a'].includes(req.session.tipo)) return res.status(403).json({ statSwal: 'error', message: 'Você não possui permissão para utilizar essa função' });

    try {
        const { filename, imageBase64 } = req.body;
        if (!filename || !imageBase64) {
            return res.status(400).json({ message: "Dados inválidos" });
        }

        const dir = path.join(process.cwd(), "entradas");

        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }

        const filePath = path.join(dir, filename);

        fs.writeFileSync(filePath, Buffer.from(imageBase64, "base64"));

        res.status(200).end();
    } catch (err) {
        console.error("Erro ao salvar imagem:", err);
        res.status(500).json({ message: "Falha ao salvar imagem" });
    }
}

export const saveImageExit = async (req, res) => {

    if (!['o', 'a'].includes(req.session.tipo)) return res.status(403).json({ statSwal: 'error', message: 'Você não possui permissão para utilizar essa função' });

    try {
        const { filename, imageBase64 } = req.body;
        if (!filename || !imageBase64) {
            return res.status(400).json({ message: "Dados inválidos" });
        }

        const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, '');

        const dir = path.join(process.cwd(), "saidas");

        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }

        const filePath = path.join(dir, filename);

        fs.writeFileSync(filePath, Buffer.from(base64Data, "base64"));

        res.status(200).end();
    } catch (err) {
        console.error("Erro ao salvar imagem:", err);
        res.status(500).json({ message: "Falha ao salvar imagem" });
    }
}

export const getRecentEntries = async (req, res) => {

    if (!['o', 'a'].includes(req.session.tipo)) return res.status(403).json({ statSwal: 'error', message: 'Você não possui permissão para utilizar essa função' });

    try {
        const [rows] = await pool.execute(
            'SELECT entradas.id, placa, categorias.nome, data_hora FROM entradas JOIN categorias ON entradas.categoria = categorias.id WHERE DATE(data_hora) = DATE(NOW())'
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Entradas não encontradas' });
        }

        console.log(rows);

        const formattedRows = rows.map(row => ({
            ...row,
            data_ptbr: format.asString('dd/MM/yyyy hh:mm:ss', new Date(row.data_hora.getTime() + 3 * 60 * 60 * 1000)) // MEU DEUS COMO EU ODEIO UTC 
        }));

        return res.status(200).json({
            entryRow: formattedRows
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Erro interno no servidor' });
    }
}

