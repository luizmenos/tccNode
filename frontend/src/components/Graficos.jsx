import { Pie, Line, Bar } from 'react-chartjs-2';
import { useRef } from 'react';
import 'chart.js/auto';

const Graficos = ({ firstChart, secondChart, thirdChart, valorTotalSaida, valorTotalDecrescimos, valorTotalAcrescimos }) => {


    const firstRef = useRef();
    const secondRef = useRef();
    const thirdRef = useRef();

    const hasValue = (v) => v !== null && v !== undefined;

    const podeSeguir =
        hasValue(firstChart?.labels) &&
        (hasValue(secondChart?.labels) || hasValue(valorTotalAcrescimos)) &&
        (hasValue(thirdChart?.labels) || hasValue(valorTotalSaida) || hasValue(valorTotalDecrescimos));
    if (!podeSeguir) return null;
    return (
        <div className="row my-3">
            <div className="col-md-4">
                <div style={{ width: "100%", height: "300px" }}>
                    <Bar options={{
                        maintainAspectRatio: false,
                        scales: {
                            x: {
                                type: 'category'
                            }
                        }
                    }} data={firstChart} ref={firstRef} />
                </div>
            </div>
            <div className="col-md-4">
                {
                    secondChart !== null && secondChart !== undefined && (
                        <div style={{ width: "100%", height: "300px" }}>
                            <Pie options={{
                                maintainAspectRatio: false

                            }} data={secondChart} ref={secondRef} />
                        </div>
                    )
                }
                {
                    valorTotalAcrescimos !== null && valorTotalAcrescimos !== undefined && (
                        <div className="card text-center shadow-sm d-flex justify-content-center align-items-center" style={{ width: "100%", height: "300px" }}>
                            <div className="card-body d-flex flex-column justify-content-center align-items-center">
                                <h5 className="card-title">Total de Créditos Acrescidos</h5>
                                <p className="card-text fs-2 fw-bold text-success">
                                    R$ {valorTotalAcrescimos.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                                </p>
                            </div>
                        </div>
                    )
                }

            </div>
            {thirdChart !== null && thirdChart !== undefined && (
                <div className="col-md-4">
                    <div style={{ width: "100%", height: "300px" }}>
                        <Line options={{
                            maintainAspectRatio: false, scales: {

                                y: {

                                    ticks: {
                                        stepSize: 1,
                                        callback: function (value) {
                                            return Number.isInteger(value) ? value : null;
                                        },
                                    },
                                },
                            },
                        }} data={thirdChart} ref={thirdRef} />
                    </div>
                </div>
            )}
            {valorTotalSaida !== null && valorTotalSaida !== undefined && (
                <div className="col-md-4">

                    <div className="card text-center shadow-sm d-flex justify-content-center align-items-center" style={{ width: "100%", height: "300px" }}>
                        <div className="card-body d-flex flex-column justify-content-center align-items-center">
                            <h5 className="card-title">Total Arrecadado</h5>
                            <p className="card-text fs-2 fw-bold text-success">
                                R$ {valorTotalSaida.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                            </p>
                        </div>
                    </div>

                </div>
            )}
            {valorTotalDecrescimos !== null && valorTotalDecrescimos !== undefined && (
                <div className="col-md-4">

                    <div className="card text-center shadow-sm d-flex justify-content-center align-items-center" style={{ width: "100%", height: "300px" }}>
                        <div className="card-body d-flex flex-column justify-content-center align-items-center">
                            <h5 className="card-title">Total de Créditos Descontados</h5>
                            <p className="card-text fs-2 fw-bold text-primary">
                                R$ {valorTotalDecrescimos.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                            </p>
                        </div>
                    </div>

                </div>
            )}
        </div>
    );
};

export default Graficos;