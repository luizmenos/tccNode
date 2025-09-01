import { Pie, Line, Bar } from 'react-chartjs-2';

const Graficos = ({ chartData }) => (
    chartData.labels && (
        <div className="row mb-3">
            <div className="col-md-4">
                <Bar data={chartData} />
            </div>
            <div className="col-md-4">
                <Pie data={chartData} />
            </div>
            <div className="col-md-4">
                <Line data={chartData} />
            </div>
        </div>
    )
);

export default Graficos;