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
                <Bar data={firstChart} ref={firstRef} />
            </div>
            <div className="col-md-4">
                <Pie data={secondChart} ref={secondRef} />
            </div>
            <div className="col-md-4">
                <Line data={thirdChart} ref={thirdRef} />
            </div>
        </div>
    ));
};

export default Graficos;