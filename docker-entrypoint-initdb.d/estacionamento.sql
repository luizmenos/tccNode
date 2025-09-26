-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Tempo de geração: 26/09/2025 às 16:47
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
  `cpf` varchar(15) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `nome` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `creditos` int NOT NULL COMMENT 'Valor em centavios',
  `data_hora_criacao` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `data_hora_alteracao` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `responsavel_criacao` int NOT NULL,
  `responsavel_ultima_alteracao` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Despejando dados para a tabela `clientes`
--

INSERT INTO `clientes` (`id`, `cpf`, `nome`, `creditos`, `data_hora_criacao`, `data_hora_alteracao`, `responsavel_criacao`, `responsavel_ultima_alteracao`) VALUES
(1, '580.675.350-60', 'Luiz Cliente', 600, '2025-09-12 11:04:17', '2025-09-23 17:31:35', 1, 1),
(4, '664.706.830-96', 'luiz cliente 2', 5000, '2025-09-12 11:53:34', '2025-09-12 11:53:34', 1, 1);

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
(17, 'abc1d23', 1, '01993510-5a4f-7452-bfcd-3ee1108a905f', '2025-09-10 19:18:08', 'n', 1),
(18, 'abc0d39', 1, '01993510-7ec4-74f2-a29a-c8ff2266e3bb', '2025-09-10 19:18:17', 'n', 1),
(19, 'poo0d88', 1, '01993510-a72a-7697-8ac2-eeaae75a621b', '2025-09-10 19:18:27', 'n', 1),
(20, 'cal0t32', 1, '01993510-c62e-7552-b0ac-86d7b96e31cc', '2025-09-10 19:18:35', 'n', 1),
(21, 'abc3d77', 1, '0199388b-128f-77b8-8181-b9e0fe73ae53', '2025-09-11 11:31:02', 'n', 1),
(22, 'aci0p12', 1, '0199390c-5bb8-7378-a829-21ddce375ecd', '2025-09-11 13:52:15', 'n', 1),
(23, 'abi3o89', 1, '0199391b-b8cf-72ca-8667-c5048f91926c', '2025-09-11 14:09:02', 'n', 1),
(24, 'aoi9o32', 1, '0199391c-7643-74bf-834e-4850941dc4e2', '2025-09-11 14:09:50', 'n', 1),
(25, 'opa0q31', 1, '01993922-684f-726a-bd96-56932fc79521', '2025-09-11 14:16:20', 'n', 1),
(26, 'abc1d23', 1, '01997ce8-46fa-7463-aced-1f07c66e06b0', '2025-09-24 18:07:01', 's', 1),
(27, 'asd1f64', 1, '01997ced-8ca3-7324-be5a-25295c747671', '2025-09-24 18:12:46', 's', 1),
(28, 'abc0d99', 1, '01997cee-2c84-7399-ad41-f60e80612a4c', '2025-09-24 18:13:27', 's', 1),
(29, 'mas1o00', 1, '01997cf8-df6e-77ba-bc9a-316da685d71d', '2025-09-24 18:25:08', 's', 1),
(30, 'fas9i32', 1, '01997cf9-8f33-72c8-b989-5d9b81877d54', '2025-09-24 18:25:53', 's', 1);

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

--
-- Despejando dados para a tabela `placas`
--

INSERT INTO `placas` (`id`, `id_cliente`, `id_categoria`, `placa`, `data_criado`, `data_alterado`, `criado_por`) VALUES
(1, 1, 1, 'ABC1D23', '2025-09-12 11:06:14', '2025-09-12 11:06:14', 1),
(2, 1, 1, 'OPA0Q31', '2025-09-12 11:06:14', '2025-09-12 11:06:14', 1),
(5, 4, 1, 'AAA1234', '2025-09-12 11:53:34', '2025-09-12 11:53:34', 1);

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
(24, 17, '2025-09-10 19:29:45', 0, 'Grátis', 0),
(25, 19, '2025-09-10 19:52:15', 100, 'dinheiro', 100),
(26, 18, '2025-09-11 11:30:22', 183988, 'pix', 183988),
(27, 20, '2025-09-11 14:44:33', 184796, NULL, 0),
(28, 21, '2025-09-11 14:47:55', 8, NULL, 0),
(29, 22, '2025-09-11 14:51:20', 183, 'cartao', 183),
(30, 23, '2025-09-11 14:52:38', 121, 'pix', 121),
(35, 24, '2025-09-11 17:45:55', 838, 'cartao', 838),
(40, 25, '2025-09-12 13:20:42', 5000, 'creditos+dinheiro', 5000);

-- --------------------------------------------------------

--
-- Estrutura para tabela `transacoes`
--

CREATE TABLE `transacoes` (
  `id` int NOT NULL,
  `id_cliente` int NOT NULL,
  `responsavel` int NOT NULL,
  `valor` int NOT NULL,
  `tipo` enum('a','d') NOT NULL COMMENT 'a: Acréscimo, d: Decréscimo',
  `data` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Despejando dados para a tabela `transacoes`
--

INSERT INTO `transacoes` (`id`, `id_cliente`, `responsavel`, `valor`, `tipo`, `data`) VALUES
(1, 1, 1, 500, 'a', '2025-09-23 17:28:44'),
(2, 1, 1, 100, 'a', '2025-09-23 17:31:35');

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
-- Índices de tabela `transacoes`
--
ALTER TABLE `transacoes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_id_cliente` (`id_cliente`),
  ADD KEY `fk_responsavel` (`responsavel`);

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
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT de tabela `entradas`
--
ALTER TABLE `entradas`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=31;

--
-- AUTO_INCREMENT de tabela `placas`
--
ALTER TABLE `placas`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de tabela `saidas`
--
ALTER TABLE `saidas`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=41;

--
-- AUTO_INCREMENT de tabela `transacoes`
--
ALTER TABLE `transacoes`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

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

--
-- Restrições para tabelas `transacoes`
--
ALTER TABLE `transacoes`
  ADD CONSTRAINT `transacoes_ibfk_1` FOREIGN KEY (`id_cliente`) REFERENCES `clientes` (`id`),
  ADD CONSTRAINT `transacoes_ibfk_2` FOREIGN KEY (`responsavel`) REFERENCES `usuarios` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
