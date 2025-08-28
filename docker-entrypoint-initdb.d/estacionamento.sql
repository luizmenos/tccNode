-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Tempo de geração: 28/08/2025 às 22:15
-- Versão do servidor: 9.4.0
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
  `id` int NOT NULL,
  `nome` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `valor` int NOT NULL COMMENT 'Cents'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Despejando dados para a tabela `categorias`
--

INSERT INTO `categorias` (`id`, `nome`, `valor`) VALUES
(1, 'carro', 1000),
(2, 'moto', 500);

-- --------------------------------------------------------

--
-- Estrutura para tabela `clientes`
--

CREATE TABLE `clientes` (
  `id` int NOT NULL,
  `cpf` varchar(11) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `nome` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `creditos` int NOT NULL COMMENT 'Valor em centavios',
  `data_hora_criacao` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `data_hora_alteracao` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `responsavel_criacao` int NOT NULL,
  `responsavel_ultima_alteracao` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Estrutura para tabela `entradas`
--

CREATE TABLE `entradas` (
  `id` int NOT NULL,
  `placa` varchar(7) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `categoria` int NOT NULL COMMENT '1 - Carro,\r\n2 - Moto',
  `identificador` tinytext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `data_hora` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ativo` enum('n','s') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 's',
  `responsavel_entrada` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Despejando dados para a tabela `entradas`
--

INSERT INTO `entradas` (`id`, `placa`, `categoria`, `identificador`, `data_hora`, `ativo`, `responsavel_entrada`) VALUES
(1, 'ABC1D23', 1, '123456789', '2025-08-21 18:54:04', 'n', 1),
(2, 'abc1d23', 1, '12d956c2-2577-4fb8-95ef-e5d035848ac3', '2025-08-22 19:41:06', 's', 1),
(3, 'abc1d22', 1, 'b8d9e281-671f-499d-ab1e-9091a1c9c4bf', '2025-08-22 19:41:44', 's', 1),
(4, 'abc1d24', 1, '7d1ee194-1dee-4834-85b6-cb29ab066acd', '2025-08-22 19:47:58', 's', 1),
(5, 'abc1d25', 1, '7ed15ec9-f1fe-4d0a-83a0-aab22b124025', '2025-08-22 19:51:23', 's', 1),
(6, 'abc1d23', 1, '3771dbb1-faf4-44dc-b141-c4326b4ca88a', '2025-08-25 18:21:00', 's', 1),
(7, 'abc1d25', 1, 'c3161da9-3870-4e41-b249-dad782548a18', '2025-08-25 18:56:49', 's', 1),
(8, 'abc1d24', 1, '8e5a97f8-ac63-459e-a047-67bf2e6b3713', '2025-08-25 18:57:30', 'n', 1);

-- --------------------------------------------------------

--
-- Estrutura para tabela `placas`
--

CREATE TABLE `placas` (
  `id` int NOT NULL,
  `id_cliente` int NOT NULL,
  `id_categoria` int NOT NULL,
  `placa` varchar(7) NOT NULL,
  `data_criado` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `data_alterado` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `criado_por` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Estrutura para tabela `saidas`
--

CREATE TABLE `saidas` (
  `id` int NOT NULL,
  `id_entrada` int NOT NULL,
  `horario_saida` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `valor_total` int NOT NULL,
  `forma_pagamento` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `valor_pago` int NOT NULL DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Despejando dados para a tabela `saidas`
--

INSERT INTO `saidas` (`id`, `id_entrada`, `horario_saida`, `valor_total`, `forma_pagamento`, `valor_pago`) VALUES
(4, 1, '2025-08-21 17:19:55', 394, '', 0),
(10, 8, '2025-08-28 20:05:15', 18971, NULL, 0),
(11, 8, '2025-08-28 20:06:21', 18975, NULL, 0),
(12, 8, '2025-08-28 20:08:02', 18983, NULL, 0),
(13, 8, '2025-08-28 20:08:53', 18983, NULL, 0),
(14, 8, '2025-08-28 20:10:59', 18992, NULL, 0),
(15, 8, '2025-08-28 20:15:00', 19012, NULL, 0);

-- --------------------------------------------------------

--
-- Estrutura para tabela `usuarios`
--

CREATE TABLE `usuarios` (
  `id` int NOT NULL,
  `usuario` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `senha_hash` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `tipo` enum('a','o','f') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `ativo` enum('s','n') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 's',
  `data_criado` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `data_atualizado` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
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
-- Índices de tabela `clientes`
--
ALTER TABLE `clientes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `responsavel_criacao` (`responsavel_criacao`),
  ADD KEY `responsavel_ultima_alteracao` (`responsavel_ultima_alteracao`);

--
-- Índices de tabela `entradas`
--
ALTER TABLE `entradas`
  ADD PRIMARY KEY (`id`),
  ADD KEY `entrada_categoria` (`categoria`),
  ADD KEY `responsavel_entrada` (`responsavel_entrada`);

--
-- Índices de tabela `placas`
--
ALTER TABLE `placas`
  ADD PRIMARY KEY (`id`),
  ADD KEY `id_cliente` (`id_cliente`),
  ADD KEY `criado_por` (`criado_por`),
  ADD KEY `id_categoria` (`id_categoria`);

--
-- Índices de tabela `saidas`
--
ALTER TABLE `saidas`
  ADD PRIMARY KEY (`id`),
  ADD KEY `id_entrada` (`id_entrada`);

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
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de tabela `clientes`
--
ALTER TABLE `clientes`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de tabela `entradas`
--
ALTER TABLE `entradas`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT de tabela `placas`
--
ALTER TABLE `placas`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de tabela `saidas`
--
ALTER TABLE `saidas`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT de tabela `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- Restrições para tabelas despejadas
--

--
-- Restrições para tabelas `clientes`
--
ALTER TABLE `clientes`
  ADD CONSTRAINT `clientes_ibfk_1` FOREIGN KEY (`responsavel_criacao`) REFERENCES `usuarios` (`id`),
  ADD CONSTRAINT `clientes_ibfk_2` FOREIGN KEY (`responsavel_ultima_alteracao`) REFERENCES `usuarios` (`id`);

--
-- Restrições para tabelas `entradas`
--
ALTER TABLE `entradas`
  ADD CONSTRAINT `entradas_ibfk_1` FOREIGN KEY (`responsavel_entrada`) REFERENCES `usuarios` (`id`),
  ADD CONSTRAINT `fk_entradas_categoria` FOREIGN KEY (`categoria`) REFERENCES `categorias` (`id`);

--
-- Restrições para tabelas `placas`
--
ALTER TABLE `placas`
  ADD CONSTRAINT `placas_ibfk_1` FOREIGN KEY (`id_cliente`) REFERENCES `clientes` (`id`),
  ADD CONSTRAINT `placas_ibfk_2` FOREIGN KEY (`criado_por`) REFERENCES `usuarios` (`id`),
  ADD CONSTRAINT `placas_ibfk_3` FOREIGN KEY (`id_categoria`) REFERENCES `categorias` (`id`);

--
-- Restrições para tabelas `saidas`
--
ALTER TABLE `saidas`
  ADD CONSTRAINT `fk_saidas_entrada` FOREIGN KEY (`id_entrada`) REFERENCES `entradas` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
