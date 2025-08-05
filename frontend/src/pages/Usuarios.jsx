import Menu from "../components/menu"
import { useState, useEffect } from "react";
import jszip from 'jszip';
import pdfmake from 'pdfmake';
import DataTable from 'datatables.net-react';
import DataTablesCore from 'datatables.net-bs5';
import 'datatables.net-buttons-bs5';
import 'datatables.net-buttons/js/buttons.html5.mjs';
import DateTime from 'datatables.net-datetime';
import 'datatables.net-fixedcolumns-bs5';
import 'datatables.net-fixedheader-bs5';
import 'datatables.net-keytable-bs5';
import 'datatables.net-responsive-bs5';
import 'datatables.net-select-bs5';
import language from '../assets/js/pt-BR.mjs';

DataTablesCore.Buttons.jszip(jszip);
DataTablesCore.Buttons.pdfMake(pdfmake);
DataTable.use(DataTablesCore);

export default function Usuarios() {
    const [tableData, setTableData] = useState([]);

    useEffect(() => {
        fetch('http://localhost:3000/api/get-users', {
            credentials: 'include'
        })
            .then(res => res.json())
            .then(data => {


                const tableRows = data.usersRow.map(user => ({
                    ...user,
                    opcoes: `
                            <button type="button" class="btn btn-danger btn-sm rounded" title="Remover Usuário"
                                onClick="removerUsuario(${user.id})">
                                <i class="bi bi-person-x"></i>
                            </button>
                            &nbsp;
                            <button type="button" class="btn btn-primary btn-sm rounded" title="Editar Usuário"
                                onClick="editarUsuario(${user.id})">
                                <i class="bi bi-pencil-square"></i>
                            </button>
                            `
                }));
                setTableData(tableRows);
            });
    }, []);

    const columns = [
        { title: 'ID', data: 'id' },
        { title: 'Nome', data: 'usuario' },
        { title: 'Opções', data: 'opções' }
    ]

    return (
        <>
            <main className="bg-light-subtle">
                <Menu />
                <div className="content w-100 m-2 rounded">
                    <div className="container-fluid pt-3">
                        <div className='card'>
                            <div className="card-header">
                                <h5 className="card-title">Usuários</h5>
                            </div>
                            <div className='card-body'>
                                <div className="container-fluid">
                                    <div className="row">
                                        <div className="col-md-12">

                                        </div>
                                    </div>
                                    <div className="row">
                                        <div className="col-md-12">
                                            <DataTable
                                                className="table table-bordered table-hover table-striped"
                                                options={{
                                                    responsive: true,
                                                    language: language,
                                                    dom: "<'row mb-2'<'col-sm-6'B>>" +
                                                        "<'row mb-2'<'col-sm-6'l><'col-sm-6'f>>" +
                                                        "<'row'<'col-12'tr>>" +
                                                        "<'row mt-2'<'col-sm-6'i><'col-sm-6  d-flex justify-content-end'p>>",
                                                    buttons: [
                                                        {
                                                            extend: 'copyHtml5',
                                                            text: 'Copiar',
                                                            className: 'btn btn-secondary',
                                                            exportOptions: { columns: [0, 1] },
                                                        },
                                                        {
                                                            extend: 'excelHtml5',
                                                            text: 'Excel',
                                                            className: 'btn btn-success',
                                                            exportOptions: { columns: [0, 1] },
                                                        },
                                                        {
                                                            extend: 'pdfHtml5',
                                                            text: 'PDF',
                                                            className: 'btn btn-danger',
                                                            exportOptions: { columns: [0, 1] },
                                                            orientation: 'landscape',
                                                            pageSize: 'A4',
                                                        },
                                                        {
                                                            extend: 'csvHtml5',
                                                            text: 'CSV',
                                                            className: 'btn btn-primary',
                                                            exportOptions: { columns: [0, 1] },
                                                        },
                                                    ]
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
                    </div>
                </div>
            </main>

        </>
    )
}