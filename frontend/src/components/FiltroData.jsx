const FiltroData = ({ currentDateFilter, setCurrentDateFilter, agora }) => {

    return (
        <div className="row mb-3">
            <div className="col-md-3">
                <input type="datetime-local"
                    name="filtroData"
                    id="filtroData"
                    value={currentDateFilter}
                    onChange={(e) => setCurrentDateFilter(e.target.value)}
                    className="form-control"
                    max={agora}
                />
            </div>
        </div>
    );
};

export default FiltroData;