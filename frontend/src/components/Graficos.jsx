import { Pie, Line, Bar } from 'react-chartjs-2';
import { useRef } from 'react';
import 'chart.js/auto';

const Graficos = ({ firstChart, secondChart, thirdChart }) => {

    const firstRef = useRef();
    const secondRef = useRef();
    const thirdRef = useRef();

    return (firstChart.labels && secondChart.labels && thirdChart.labels && (
        <div className="row my-3">
            <div className="col-md-4">
                <div style={{ width: "100%", height: "300px" }}>
                    <Bar options={{ maintainAspectRatio: false }} data={firstChart} ref={firstRef} />
                </div>
            </div>
            <div className="col-md-4">
                <div style={{ width: "100%", height: "300px" }}>
                    <Pie options={{ maintainAspectRatio: false }} data={secondChart} ref={secondRef} />
                </div>
            </div>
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
        </div>
    ));
};

export default Graficos;