-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Tempo de geração: 14/08/2025 às 01:34
-- Versão do servidor: 10.4.28-MariaDB
-- Versão do PHP: 8.2.4

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Banco de dados: `estacionamento`
--

-- --------------------------------------------------------

--
-- Estrutura para tabela `categorias`
--

CREATE TABLE `categorias` (
  `id` int(11) NOT NULL,
  `nome` varchar(20) NOT NULL,
  `valor` int(11) NOT NULL COMMENT 'Cents'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Despejando dados para a tabela `categorias`
--

INSERT INTO `categorias` (`id`, `nome`, `valor`) VALUES
(1, 'carro', 1000),
(2, 'moto', 500);

-- --------------------------------------------------------

--
-- Estrutura para tabela `entradas`
--

CREATE TABLE `entradas` (
  `id` int(11) NOT NULL,
  `placa` varchar(7) NOT NULL,
  `categoria` int(11) NOT NULL COMMENT '1 - Carro,\r\n2 - Moto',
  `identificador` tinytext NOT NULL,
  `data_hora` timestamp NOT NULL DEFAULT current_timestamp(),
  `ativo` enum('n','s') NOT NULL DEFAULT 's'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Despejando dados para a tabela `entradas`
--

INSERT INTO `entradas` (`id`, `placa`, `categoria`, `identificador`, `data_hora`, `ativo`) VALUES
(1, 'ABC1D23', 1, '123456789', '2025-08-04 18:54:04', 's');

-- --------------------------------------------------------

--
-- Estrutura para tabela `usuarios`
--

CREATE TABLE `usuarios` (
  `id` int(11) NOT NULL,
  `usuario` varchar(20) NOT NULL,
  `senha_hash` varchar(255) NOT NULL,
  `tipo` enum('a','o','f') DEFAULT NULL,
  `ativo` enum('s','n') NOT NULL DEFAULT 's',
  `data_criado` timestamp NOT NULL DEFAULT current_timestamp(),
  `data_atualizado` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Despejando dados para a tabela `usuarios`
--

INSERT INTO `usuarios` (`id`, `usuario`, `senha_hash`, `tipo`, `ativo`, `data_criado`, `data_atualizado`) VALUES
(1, 'luiz', '$argon2id$v=19$m=65536,t=4,p=1$dGpUdUpyWHJ6bXVDc1dxeg$TejFbzV6Id6iIEeNLyI1J1ozsZQv4tfTQzUfILaD9LA', 'a', 's', '2025-08-11 23:27:39', '2025-08-11 23:27:50'),
(2, 'Operador', '$argon2id$v=19$m=65536,t=3,p=4$kxYhxQvWKgL5ejXOnXkR6A$pV/R0Q7z1DSyVANNPiMegm0CA4ZokYR2QNtrqoO9j8c', 'o', 's', '2025-08-11 23:27:39', '2025-08-11 23:28:48'),
(3, 'Financeiro', '$argon2id$v=19$m=65536,t=3,p=4$AWUGrH/LWpbrJ0PTvXwnbg$39pTGjVtEACUEAoSyb2OwzKH0VikXAAPd5tVJNi5oAg', 'f', 's', '2025-08-13 21:52:56', '2025-08-13 21:53:15');

--
-- Índices para tabelas despejadas
--

--
-- Índices de tabela `categorias`
--
ALTER TABLE `categorias`
  ADD PRIMARY KEY (`id`);

--
-- Índices de tabela `entradas`
--
ALTER TABLE `entradas`
  ADD PRIMARY KEY (`id`),
  ADD KEY `entrada_categoria` (`categoria`);

--
-- Índices de tabela `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT para tabelas despejadas
--

--
-- AUTO_INCREMENT de tabela `categorias`
--
ALTER TABLE `categorias`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de tabela `entradas`
--
ALTER TABLE `entradas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de tabela `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
