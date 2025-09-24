import Menu from "../components/Menu"
import { useState, useEffect, useRef } from "react";

import Tab from 'react-bootstrap/Tab';
import Tabs from 'react-bootstrap/Tabs';


import FiltroBotoes from "../components/FiltroBotoes";
import FiltroData from "../components/FiltroData";
import Graficos from "../components/Graficos";
import TabelaRelatorios from "../components/TabelaRelatorios";

export default function Relatorios() {

    const agora = new Date();
    const tzOffset = agora.getTimezoneOffset() * 60000;
    const localISOTime = new Date(agora - tzOffset).toISOString().slice(0, 10);

    const [currentTab, setCurrentTab] = useState("entradas");
    const [currentFilter, setCurrentFilter] = useState("diario");
    const [currentDateFilter, setCurrentDateFilter] = useState(localISOTime);
    const [currentPeriodoDiaFilter, setCurrentPeriodoDiaFilter] = useState(null);

    /**
      * 
      * ENTRADAS
      * 
      */

    const [tableDataEntradas, setTableDataEntradas] = useState([]);
    const [columnsEntradas, setColumnsEntradas] = useState([
        { title: 'ID', data: 'id' },
        { title: 'Placa', data: 'placa' },
        { title: 'Tipo Veículo', data: 'categoria' },
        { title: 'Data e Horário', data: 'data_hora' },
        { title: 'Realizou Saída', data: 'realizou_saida' },
        { title: 'Responsável pela Entrada', data: 'responsavel_entrada' }
    ]);

    const [chartCategorias, setChartCategoria] = useState({});
    const [chartSaidas, setChartSaidas] = useState({});
    const [chartPorDia, setChartPorDia] = useState({});

    /**
      * 
      * SAÍDAS
      * 
      */

    const [tableDataSaidas, setTableDataSaidas] = useState([]);
    const [columnsSaidas, setColumnsSaidas] = useState([
        { title: 'ID', data: 'id' },
        { title: 'Placa', data: 'placa' },
        { title: 'Data e Horário', data: 'horario_saida' },
        { title: 'Valor', data: 'valor_total' },
        { title: 'Método de Pagamento', data: 'metodo_pagamento' }
    ]);

    const [chartValores, setChartValores] = useState({});
    const [chartValorTotal, setChartValorTotal] = useState({});
    const [chartQuantidade, setChartQuantidade] = useState({});

    /**
     * 
     * TRANSAÇÕES
     * 
     */

    const [tableDataTransacoes, setTableDataTransacoes] = useState([]);
    const columnsTransacoes = [
        { title: 'ID', data: 'id' },
        { title: 'Cliente', data: 'cliente' },
        { title: 'Data', data: 'data_transacao' },
        { title: 'Operação', data: 'tipo_transacao' },
        { title: 'Valor', data: 'valor_transacao' },
    ];

    const [chartTransacaoPorDia, setChartTransacaoPorDia] = useState({});
    const [chartValorAcrescimos, setChartValorAcrescimos] = useState({});
    const [chartValorDecrescimos, setChartValorDecrescimos] = useState({});

    useEffect(() => {
        const periodo = currentDateFilter ? new Date(currentDateFilter) : new Date();
        fetchData(currentTab, currentFilter, periodo, currentPeriodoDiaFilter);
    }, [currentTab, currentFilter, currentDateFilter, currentPeriodoDiaFilter]);

    const fetchData = async (tab, filter, periodo = new Date(), periodoDiaFilter = null) => {

        let periodoMax;

        switch (filter) {
            default:
            case "diario":
                periodoMax = 1;
                break;
            case "semanal":
                periodoMax = 7;
                break;
            case "quinzenal":
                periodoMax = 15;
                break;
            case "mensal":
                periodoMax = 30;
                break;
        }

        let url = "";
        switch (tab) {
            default:
            case "entradas":
                url = 'http://localhost:3000/api/report/entry';
                break;

            case "saidas":
                url = 'http://localhost:3000/api/report/exit';
                break;

            case "transacoes":
                url = 'http://localhost:3000/api/report/transaction';
                break;
        }

        try {
            const params = new URLSearchParams({
                periodo: periodo.toISOString(),
                periodoMax: periodoMax,
            });

            if (periodoDiaFilter) {
                params.append('periodoDia', periodoDiaFilter);
            }

            const res = await fetch(
                `${url}?${params.toString()}`,
                { credentials: "include" }
            );

            const data = await res.json();


            const tableRows = data.reportRow.map((report) => {
                const rawValor = report?.valor_transacao ?? report?.valor_total ?? "0";

                const numeric = parseFloat(
                    rawValor.replace("R$", "").replace(/\s/g, "").replace(",", ".")
                );

                return {
                    ...report,
                    valor_total: isNaN(numeric)
                        ? "R$ 0,00"
                        : `R$ ${numeric.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`,
                    valor_transacao: isNaN(numeric)
                        ? "R$ 0,00"
                        : `R$ ${numeric.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`,
                };
            });
            switch (tab) {
                default:
                case "entradas":
                    setTableDataEntradas(tableRows);

                    const categorias = {};
                    data.reportRow.forEach(r => {
                        categorias[r.categoria] = (categorias[r.categoria] || 0) + 1;
                    });

                    setChartCategoria({
                        labels: Object.keys(categorias),
                        datasets: [
                            {
                                label: "Veículos por Categoria",
                                data: Object.values(categorias),
                                backgroundColor: ["#36A2EB", "#FF6384"],
                            },
                        ],
                    });

                    const saidas = { Sim: 0, Não: 0 };

                    data.reportRow.forEach(r => {
                        saidas[r.realizou_saida] = (saidas[r.realizou_saida] || 0) + 1;
                    });

                    const labelsMap = {
                        "Não": "Veículo realizou saída",
                        "Sim": "Veículo permanece no estacionamento"
                    };

                    setChartSaidas({
                        labels: Object.keys(saidas).map(k => labelsMap[k]),
                        datasets: [
                            {
                                label: "Movimentação de Veículos",
                                data: Object.values(saidas),
                                backgroundColor: ["#dc3545", "#28a745"],
                            },
                        ],
                    });

                    const porDia = {};
                    data.reportRow.forEach(r => {
                        const dia = r.data_hora.slice(0, 11);
                        porDia[dia] = (porDia[dia] || 0) + 1;
                    });

                    setChartPorDia({
                        labels: Object.keys(porDia),
                        datasets: [
                            {
                                label: "Veículos por Dia",
                                data: Object.values(porDia),
                                borderColor: "rgba(75, 192, 192, 1)",
                                backgroundColor: "rgba(75, 192, 192, 0.2)",
                                tension: 0.3,
                                fill: true
                            },
                        ],
                    });

                    break;
                case "saidas":
                    setTableDataSaidas(tableRows);

                    const porDiaSaida = {};
                    data.reportRow.forEach(r => {

                        const dia = r.horario_saida.slice(0, 11);
                        const valor = parseFloat(r.valor_total.replace("R$ ", "").replace(",", "."));
                        porDiaSaida[dia] = (porDiaSaida[dia] || 0) + valor;
                    });

                    setChartValores({
                        labels: Object.keys(porDiaSaida),
                        datasets: [
                            {
                                label: "Valor arrecadado por dia (R$)",
                                data: Object.values(porDiaSaida),
                                borderColor: "rgba(75, 192, 192, 1)",
                                backgroundColor: "rgba(75, 192, 192, 0.5)",
                                tension: 0.3,
                                fill: true,
                            },
                        ],
                    });

                    const totalPeriodo = data.reportRow.reduce((acc, r) => {
                        const valor = parseFloat(r.valor_total.replace("R$ ", "").replace(",", "."));
                        return acc + valor;
                    }, 0);

                    setChartValorTotal(totalPeriodo);

                    const formas = {};

                    data.reportRow.forEach(r => {
                        const fp = r.metodo_pagamento || "Outros";
                        formas[fp] = (formas[fp] || 0) + 1;
                    });

                    setChartQuantidade({
                        labels: Object.keys(formas),
                        datasets: [
                            {
                                label: "Formas de pagamento",
                                data: Object.values(formas),
                                backgroundColor: [
                                    "#77dd77",
                                    "#FF6384",
                                    "#FFCE56",
                                    "#4BC0C0",
                                    "#9966FF",
                                    "#FF9F40",
                                    "#36A2EB"
                                ]
                            },
                        ],
                    });

                    break;
                case "transacoes":
                    setTableDataTransacoes(tableRows);

                    const porDiaTransacao = {};
                    data.reportRow.forEach(r => {
                        const dia = r.data_transacao.slice(0, 11);
                        const valor = parseFloat(r.valor_transacao.replace("R$ ", "").replace(",", "."));
                        porDiaTransacao[dia] = (porDiaTransacao[dia] || 0) + valor;
                    });

                    setChartTransacaoPorDia({
                        labels: Object.keys(porDiaTransacao),
                        datasets: [
                            {
                                
                                label: "Valor movimentado por dia (R$)",
                                data: Object.values(porDiaTransacao),
                                borderColor: "rgb(75, 192, 95)",
                                backgroundColor: "rgba(75, 192, 110, 0.5)",
                                tension: 0.3,
                                fill: true,
                            },
                        ],
                    });

                    const totalPeriodoAcrescimos = data.reportRow.reduce((acc, r) => {

                        if (r.tipo_transacao_compare == 'd') return acc;
                        const valor = parseFloat(r.valor_transacao.replace("R$ ", "").replace(",", "."));
                        return acc + valor;
                    }, 0);

                    setChartValorAcrescimos(totalPeriodoAcrescimos);


                    const totalPeriodoDecrescimos = data.reportRow.reduce((acc, r) => {
                        if (r.tipo_transacao_compare == 'a') return acc;
                        const valor = parseFloat(r.valor_transacao.replace("R$ ", "").replace(",", "."));
                        return acc + valor;
                    }, 0);

                    setChartValorDecrescimos(totalPeriodoDecrescimos);


                    console.log(chartTransacaoPorDia);
                    console.log(chartValorAcrescimos);
                    console.log(chartValorDecrescimos);
                    break;

            }
        } catch (err) {
            console.error("Erro ao buscar dados:", err);
        }

    };

    const periodFilters = [
        { value: "diario", label: "Diário" },
        { value: "semanal", label: "Semanal" },
        { value: "quinzenal", label: "Quinzenal" },
        { value: "mensal", label: "Mensal" }
    ];

    const dayPeriodFilters = [
        { value: null, label: "Todos" },
        { value: "manha", label: "Manhã" },
        { value: "tarde", label: "Tarde" },
        { value: "noite", label: "Noite" }
    ];

    return (
        <main className="bg-light-subtle">
            <Menu />
            <div className="content w-100 m-2 rounded">
                <div className="container-fluid pt-3">
                    <div className='card'>
                        <div className="card-header">
                            <h5 className="card-title">Relatórios</h5>
                        </div>
                        <div className='card-body'>
                            <div className="container-fluid">
                                <div className="row mb-3">
                                    <div className="col-md-12">
                                        <Tabs
                                            id="controlled-tab-example"
                                            activeKey={currentTab}
                                            onSelect={(k) => setCurrentTab(k)}
                                            className="mb-3"
                                        >
                                            <Tab eventKey="entradas" title="Entradas">
                                                <div className="row">
                                                    <div className="col-md-4">
                                                        <h5 className="mt-3">Data:</h5>
                                                        <FiltroData
                                                            currentDateFilter={currentDateFilter}
                                                            setCurrentDateFilter={setCurrentDateFilter}
                                                            agora={localISOTime}
                                                        />
                                                    </div>
                                                    <div className="col-md-4">
                                                        <h5 className="mt-3">Filtrar por Período:</h5>
                                                        <FiltroBotoes
                                                            filters={periodFilters}
                                                            currentActiveFilter={currentFilter}
                                                            onFilterChange={setCurrentFilter}
                                                        />
                                                    </div>
                                                    <div className="col-md-4">
                                                        <h5 className="mt-3">Filtrar por Período do Dia:</h5>
                                                        <FiltroBotoes
                                                            filters={dayPeriodFilters}
                                                            currentActiveFilter={currentPeriodoDiaFilter}
                                                            onFilterChange={setCurrentPeriodoDiaFilter}
                                                        />
                                                    </div>
                                                </div>

                                                <hr className="my-4" />

                                                <TabelaRelatorios tableData={tableDataEntradas} columns={columnsEntradas} />
                                                <Graficos firstChart={chartCategorias} secondChart={chartSaidas} thirdChart={chartPorDia} />
                                            </Tab>
                                            <Tab eventKey="saidas" title="Saídas">
                                                <div className="row">
                                                    <div className="col-md-4">
                                                        <h5 className="mt-3">Data:</h5>
                                                        <FiltroData
                                                            currentDateFilter={currentDateFilter}
                                                            setCurrentDateFilter={setCurrentDateFilter}
                                                            agora={localISOTime}
                                                        />
                                                    </div>
                                                    <div className="col-md-4">
                                                        <h5 className="mt-3">Filtrar por Período:</h5>
                                                        <FiltroBotoes
                                                            filters={periodFilters}
                                                            currentActiveFilter={currentFilter}
                                                            onFilterChange={setCurrentFilter}
                                                        />
                                                    </div>
                                                    <div className="col-md-4">
                                                        <h5 className="mt-3">Filtrar por Período do Dia:</h5>
                                                        <FiltroBotoes
                                                            filters={dayPeriodFilters}
                                                            currentActiveFilter={currentPeriodoDiaFilter}
                                                            onFilterChange={setCurrentPeriodoDiaFilter}
                                                        />
                                                    </div>
                                                </div>

                                                <hr className="my-4" />
                                                <TabelaRelatorios tableData={tableDataSaidas} columns={columnsSaidas} />
                                                <Graficos firstChart={chartValores} secondChart={chartQuantidade} valorTotalSaida={chartValorTotal} />
                                            </Tab>
                                            <Tab eventKey="transacoes" title="Transações">
                                                <div className="row">
                                                    <div className="col-md-4">
                                                        <h5 className="mt-3">Data:</h5>
                                                        <FiltroData
                                                            currentDateFilter={currentDateFilter}
                                                            setCurrentDateFilter={setCurrentDateFilter}
                                                            agora={localISOTime}
                                                        />
                                                    </div>
                                                    <div className="col-md-4">
                                                        <h5 className="mt-3">Filtrar por Período:</h5>
                                                        <FiltroBotoes
                                                            filters={periodFilters}
                                                            currentActiveFilter={currentFilter}
                                                            onFilterChange={setCurrentFilter}
                                                        />
                                                    </div>
                                                    <div className="col-md-4">
                                                        <h5 className="mt-3">Filtrar por Período do Dia:</h5>
                                                        <FiltroBotoes
                                                            filters={dayPeriodFilters}
                                                            currentActiveFilter={currentPeriodoDiaFilter}
                                                            onFilterChange={setCurrentPeriodoDiaFilter}
                                                        />
                                                    </div>
                                                </div>

                                                <hr className="my-4" />

                                                <TabelaRelatorios tableData={tableDataTransacoes} columns={columnsTransacoes} />
                                                <Graficos firstChart={chartTransacaoPorDia} valorTotalAcrescimos={chartValorAcrescimos} valorTotalDecrescimos={chartValorDecrescimos} />
                                            </Tab>
                                        </Tabs>


                                    </div>
                                </div>

                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </main>

    )
}