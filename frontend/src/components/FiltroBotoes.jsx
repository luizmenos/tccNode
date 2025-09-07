const FiltroBotoes = ({ filters, currentActiveFilter, onFilterChange }) => (

    <div className="btn-group" role="group">
        {filters.map((filtro) => (
            <button
                key={filtro.value}
                className={`btn ${currentActiveFilter === filtro.value ? "btn-dark" : "btn-outline-dark"
                    }`}
                onClick={() => onFilterChange(filtro.value)}
            >
                {filtro.label}
            </button>
        ))}
    </div>

);

export default FiltroBotoes;
