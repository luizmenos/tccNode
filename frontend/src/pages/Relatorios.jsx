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
    const localISOTime = new Date(agora - tzOffset).toISOString().slice(0, 16);

    const [currentTab, setCurrentTab] = useState("entradas");
    const [currentFilter, setCurrentFilter] = useState("diario");
    const [currentDateFilter, setCurrentDateFilter] = useState(localISOTime);

    const [tableDataEntradas, setTableDataEntradas] = useState([]);
    const [columnsEntradas, setColumnsEntradas] = useState([
        { title: 'ID', data: 'id' },
        { title: 'Placa', data: 'placa' },
        { title: 'Tipo Veículo', data: 'categoria' },
        { title: 'Data e Horário', data: 'data_hora' },
        { title: 'Realizou Saída', data: 'realizou_saida' },
        { title: 'Responsável pela Entrada', data: 'responsavel_entrada' }
    ]);

    const [tableDataSaidas, setTableDataSaidas] = useState([]);
    const [columnsSaidas, setColumnsSaidas] = useState([
        { title: 'ID', data: 'id' },
        { title: 'Placa', data: 'placa' },
        { title: 'Data e Horário', data: 'horario_saida' },
        { title: 'Valor', data: 'valor_total' },
        { title: 'Método de Pagamento', data: 'metodo_pagamento' }
    ]);

    /**
     * 
     * CLIENTES AINDA PRECISA DE AJUSTES 
     * 
     */

    const [tableDataClientes, setTableDataClientes] = useState([]);
    const [columnsClientes, setColumnsClientes] = useState([
        { title: 'ID', data: 'id' },
        { title: 'Placa', data: 'placa' },
        { title: 'Data e Horário', data: 'data_hora' },
        { title: 'Responsável pela Entrada', data: 'responsavel_entrada' }
    ]);

    const [chartCategorias, setChartCategoria] = useState({});
    const [chartSaidas, setChartSaidas] = useState({});
    const [chartPorDia, setChartPorDia] = useState({});

    const [periodo, setPeriodo] = useState(new Date());
    const [periodoMax, setPeriodoMax] = useState(1);

    console.log(currentDateFilter);


    useEffect(() => {
        setPeriodo(currentDateFilter ? new Date(currentDateFilter) : new Date());
        fetchData(currentTab, currentFilter, periodo);
    }, [currentTab, currentFilter, currentDateFilter]);

    const fetchData = async (tab, filter, periodo = new Date()) => {


        switch (filter) {
            default:
            case "diario":
                setPeriodoMax(1);
                break;
            case "semanal":
                setPeriodoMax(7);
                break;
            case "quinzenal":
                setPeriodoMax(15);
                break;
            case "mensal":
                setPeriodoMax(30);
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

            case "clientes":
                url = 'http://localhost:3000/api/report/client';

                break;
        }

        try {
            const res = await fetch(
                `${url}?${new URLSearchParams({
                    periodo: periodo.toISOString(),
                    periodoMax: periodoMax,
                })}`,
                { credentials: "include" }
            );

            const data = await res.json();


            const tableRows = data.reportRow.map((report) => ({
                ...report,
            }));

            switch (tab) {
                default:
                case "entradas":
                    setTableDataEntradas(tableRows);
                    break;
                case "saidas":
                    setTableDataSaidas(tableRows);
                    break;
                case "clientes":
                    setTableDataClientes(tableRows);
                    break;

            }


            const categorias = {};
            data.reportRow.forEach(r => {
                categorias[r.categoria] = (categorias[r.categoria] || 0) + 1;
            });

            setChartCategoria({
                labels: Object.keys(categorias),
                datasets: [
                    {
                        label: "Clientes por Categoria",
                        data: Object.values(categorias),
                        backgroundColor: ["#36A2EB", "#FF6384", "#FFCE56", "#4BC0C0"],
                    },
                ],
            });

            const saidas = { Sim: 0, Não: 0 };

            data.reportRow.forEach(r => {
                saidas[r.realizou_saida] = (saidas[r.realizou_saida] || 0) + 1;
            });

            // Mapeamento de labels
            const labelsMap = {
                "Não": "Cliente realizou saída",
                "Sim": "Cliente permanece no estacionamento"
            };

            setChartSaidas({
                labels: Object.keys(saidas).map(k => labelsMap[k]),
                datasets: [
                    {
                        label: "Movimentação de Clientes",
                        data: Object.values(saidas),
                        backgroundColor: ["#dc3545", "#28a745"],
                    },
                ],
            });

            const porDia = {};
            data.reportRow.forEach(r => {
                const dia = new Date(r.data_hora).toLocaleDateString("pt-BR"); // só a data
                porDia[dia] = (porDia[dia] || 0) + 1;
            });

            setChartPorDia({
                labels: Object.keys(porDia),
                datasets: [
                    {
                        label: "Clientes por Dia",
                        data: Object.values(porDia),
                        borderColor: "rgba(75, 192, 192, 1)",
                        backgroundColor: "rgba(75, 192, 192, 0.2)",
                        tension: 0.3,
                        fill: true
                    },
                ],
            });
        } catch (err) {
            console.error("Erro ao buscar dados:", err);
        }

    };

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
                                                <FiltroBotoes currentFilter={currentFilter} setCurrentFilter={setCurrentFilter} />
                                                <FiltroData
                                                    currentDateFilter={currentDateFilter}
                                                    setCurrentDateFilter={setCurrentDateFilter}
                                                    agora={localISOTime}
                                                />
                                                <hr></hr>

                                                <TabelaRelatorios tableData={tableDataEntradas} columns={columnsEntradas} />
                                                <Graficos firstChart={chartCategorias} secondChart={chartSaidas} thirdChart={chartPorDia} />
                                            </Tab>
                                            <Tab eventKey="saidas" title="Saídas">
                                                <FiltroBotoes currentFilter={currentFilter} setCurrentFilter={setCurrentFilter} />
                                                <FiltroData
                                                    currentDateFilter={currentDateFilter}
                                                    setCurrentDateFilter={setCurrentDateFilter}
                                                    agora={localISOTime}
                                                />
                                                <hr></hr>
                                                <TabelaRelatorios tableData={tableDataSaidas} columns={columnsSaidas} />
                                                {/* <Graficos chartData={chartData} /> */}
                                            </Tab>
                                            <Tab eventKey="clientes" title="Clientes">
                                                <FiltroBotoes currentFilter={currentFilter} setCurrentFilter={setCurrentFilter} />
                                                <FiltroData
                                                    currentDateFilter={currentDateFilter}
                                                    setCurrentDateFilter={setCurrentDateFilter}
                                                    agora={localISOTime}
                                                />
                                                <hr></hr>

                                                {/* <TabelaRelatorios tableData={tableData} columns={columns} /> */}
                                                {/* <Graficos chartData={chartData} /> */}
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