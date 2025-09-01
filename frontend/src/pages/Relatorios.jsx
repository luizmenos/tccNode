import Menu from "../components/Menu"
import { useState, useEffect } from "react";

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
    const [tableData, setTableData] = useState([]);
    const [chartData, setChartData] = useState({});

    console.log(currentDateFilter);
    let columns;

    useEffect(() => {
        const periodo = currentDateFilter ? new Date(currentDateFilter) : new Date();
        fetchData(currentTab, currentFilter, periodo);
    }, [currentTab, currentFilter, currentDateFilter]);

    const fetchData = async (tab, filter, periodo = new Date()) => {
        let periodoMax;

        switch (filter) {
            default:
            case "diario":
                periodoMax = periodo.getDate() + 1;
                break;
            case "semanal":
                periodoMax = periodo.getDate() + 7;
                break;
            case "quinzenal":
                periodoMax = periodo.getDate() + 15;
                break;
            case "mensal":
                periodoMax = periodo.getDate() + 30;
                break;
        }

        let url = "";
        switch (tab) {
            default:
            case "entradas":
                url = 'http://localhost:3000/api/report/entry?';
                columns = [
                    {
                        title: 'ID', data: 'id'
                    },
                    { title: 'Placa', data: 'placa' },
                    { title: 'Data e Horário', data: 'data_hora' },
                    { title: 'Responsável pela Entrada', data: 'responsavel_entrada' }
                ];
                break;

            case "saidas":
                url = 'http://localhost:3000/api/report/exit?';
                columns = [
                    {
                        title: 'ID', data: 'id'
                    },
                    { title: 'Placa', data: 'placa' },
                    { title: 'Data e Horário', data: 'data_hora' },
                    { title: 'Responsável pela Entrada', data: 'responsavel_entrada' }
                ];
                break;

            case "clientes":
                url = 'http://localhost:3000/api/report/client?';
                columns = [
                    {
                        title: 'ID', data: 'id'
                    },
                    { title: 'Placa', data: 'placa' },
                    { title: 'Data e Horário', data: 'data_hora' },
                    { title: 'Responsável pela Entrada', data: 'responsavel_entrada' }
                ];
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
            setTableData(tableRows);

            const labels = data.reportRow.map((r) => r.data);
            const values = data.reportRow.map((r) => r.total);

            setChartData({
                labels,
                datasets: [
                    {
                        label: "Quantidade",
                        data: values,
                        borderColor: "rgba(75, 192, 192, 1)",
                        backgroundColor: "rgba(75, 192, 192, 0.2)",
                        tension: 0.3,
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
                                                <FiltroBotoes setCurrentFilter={setCurrentFilter} />
                                                <FiltroData
                                                    currentDateFilter={currentDateFilter}
                                                    setCurrentDateFilter={setCurrentDateFilter}
                                                    agora={localISOTime}
                                                />
                                                <hr></hr>

                                                <TabelaRelatorios tableData={tableData} columns={columns} />
                                                <Graficos chartData={chartData} />
                                            </Tab>
                                            <Tab eventKey="saidas" title="Saídas">
                                                <FiltroBotoes setCurrentFilter={setCurrentFilter} />
                                                <FiltroData
                                                    currentDateFilter={currentDateFilter}
                                                    setCurrentDateFilter={setCurrentDateFilter}
                                                    agora={localISOTime}
                                                />
                                                <hr></hr>
                                                <TabelaRelatorios tableData={tableData} columns={columns} />
                                                <Graficos chartData={chartData} />
                                            </Tab>
                                            <Tab eventKey="clientes" title="Clientes">
                                                <FiltroBotoes setCurrentFilter={setCurrentFilter} />
                                                <FiltroData
                                                    currentDateFilter={currentDateFilter}
                                                    setCurrentDateFilter={setCurrentDateFilter}
                                                    agora={localISOTime}
                                                />
                                                <hr></hr>

                                                <TabelaRelatorios tableData={tableData} columns={columns} />
                                                <Graficos chartData={chartData} />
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