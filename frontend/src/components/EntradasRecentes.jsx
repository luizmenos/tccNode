import DataTable from 'datatables.net-react';

// --- Core and Styling ---
import DataTablesCore from 'datatables.net-bs5';

import language from '../assets/js/pt-BR.mjs';


DataTable.use(DataTablesCore);

export default function EntradasRecentes({ tableData }) {

    const columns = [
        { title: 'ID', data: 'id' },
        { title: 'Placa', data: 'placa' },
        { title: 'Categoria', data: 'nome' },
        { title: 'Data e Horário', data: 'data_ptbr' }
    ];


    return (
        <div className='card shadow-sm'>
            <div className="card-header">
                <h5 className="card-title">
                    Entradas Recentes
                </h5>
            </div>
            <div className="card-body d-flex justify-content-center align-items-center">
                <div className="container-fluid">
                    <div className="row">
                        <div className="col-md-12">
                            <DataTable

                                id="tabelaEntradas"
                                className="table table-bordered table-hover table-striped"
                                options={{
                                    language: language
                                }}
                                columns={columns}
                                data={tableData}
                                pagination
                                search
                                sorting
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )

}