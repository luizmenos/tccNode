import jszip from 'jszip';
import pdfmake from 'pdfmake';
import DataTable from 'datatables.net-react';

// --- Core and Styling ---
import DataTablesCore from 'datatables.net-bs5';

// --- Buttons Extension ---
import 'datatables.net-buttons';
import 'datatables.net-buttons-bs5';
import 'datatables.net-buttons/js/buttons.html5.mjs';

// --- Other Extensions ---
import DateTime from 'datatables.net-datetime';
import 'datatables.net-fixedcolumns-bs5';
import 'datatables.net-fixedheader-bs5';
import 'datatables.net-keytable-bs5';
import 'datatables.net-responsive-bs5';
import 'datatables.net-select-bs5';

// --- Project-specific files ---
import language from '../assets/js/pt-BR.mjs';

DataTablesCore.Buttons.jszip(jszip);
DataTablesCore.Buttons.pdfMake(pdfmake);

DataTable.use(DataTablesCore);

import { useRef, useEffect } from 'react';

const TabelaRelatorios = ({ tableData, columns }) => {
    const tableRef = useRef();

    useEffect(() => {
        if (tableRef.current) {
            const table = tableRef.current.dt();
            table.clear();
            table.rows.add(tableData);
            table.draw();
        }
    }, [tableData]);
    return (
        <DataTable
            ref={tableRef}
            id="tabelaRelatorio"
            className="table table-bordered table-hover table-striped"
            options={{
                responsive: true,
                language: language,
                dom:
                    "<'row mb-2'<'col-sm-12 d-flex justify-content-start gap-2'B>>" +
                    "<'row mb-2'<'col-sm-6'l><'col-sm-6'f>>" +
                    "<'row'<'col-12'tr>>" +
                    "<'row mt-2'<'col-sm-6'i><'col-sm-6 d-flex justify-content-end'p>>",
                buttons: {
                    dom: {
                        button: {
                            className: ''
                        }
                    },
                    buttons: [

                        {
                            extend: "copyHtml5",
                            text: '<i class="bi bi-clipboard"></i> Copiar',
                            className: "btn btn-outline-secondary btn-sm",
                            exportOptions: { columns: [0, 1] },
                        },
                        {
                            extend: "excelHtml5",
                            text: '<i class="bi bi-file-earmark-excel"></i> Excel',
                            className: "btn btn-outline-success btn-sm",
                            exportOptions: { columns: [0, 1] },
                        },
                        {
                            extend: "pdfHtml5",
                            text: '<i class="bi bi-file-earmark-pdf"></i> PDF',
                            className: "btn btn-outline-danger btn-sm",
                            exportOptions: { columns: [0, 1] },
                            orientation: "landscape",
                            pageSize: "A4",
                        },
                        {
                            extend: "csvHtml5",
                            text: '<i class="bi bi-filetype-csv"></i> CSV',
                            className: "btn btn-outline-primary btn-sm",
                            exportOptions: { columns: [0, 1] },
                        },
                    ],
                }
            }}
            columns={columns}
            data={tableData}
            pagination
            search
            sorting
        />
    );
};

export default TabelaRelatorios;