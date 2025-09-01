const FiltroBotoes = ({ setCurrentFilter }) => (
    <div className="row mb-3">
        <div className="col-md-12">
            <div className="btn-group" role="group">
                {["diario", "semanal", "quinzenal", "mensal"].map((filtro) => (
                    <button
                        key={filtro}
                        className="btn btn-dark"
                        onClick={() => setCurrentFilter(filtro)}
                    >
                        {filtro.charAt(0).toUpperCase() + filtro.slice(1)}
                    </button>
                ))}
            </div>
        </div>
    </div>
);

export default FiltroBotoes;