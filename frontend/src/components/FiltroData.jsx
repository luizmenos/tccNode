const FiltroData = ({ currentDateFilter, setCurrentDateFilter, agora }) => {

    return (

        <input type="date"
            name="filtroData"
            id="filtroData"
            value={currentDateFilter}
            onChange={(e) => setCurrentDateFilter(e.target.value)}
            className="form-control"
            max={agora}
        />

    );
};

export default FiltroData;