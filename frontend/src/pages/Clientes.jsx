import Menu from "../components/Menu"
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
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
// import 'datatables.net-responsive-bs5';
import 'datatables.net-select-bs5';

// --- Project-specific files ---
import language from '../assets/js/pt-BR.mjs';
import Swal from "sweetalert2";
import ReactDOM from "react-dom/client";
import FormularioEdicao from "../components/FormularioEdicao";


DataTablesCore.Buttons.jszip(jszip);
DataTablesCore.Buttons.pdfMake(pdfmake);

DataTable.use(DataTablesCore);

export default function Clientes() {
    const [tableData, setTableData] = useState([]);
    const [quantUsuarios, setQuantUsuarios] = useState(0);
    const [quantUsuariosAtivos, setQuantUsuariosAtivos] = useState(0);
    const [quantUsuariosInativos, setQuantUsuariosInativos] = useState(0);

    useEffect(() => {
        fetch('http://localhost:3000/api/user/all', {
            credentials: 'include'
        })
            .then(res => res.json())
            .then(data => {
                const tableRows = data.usersRow.map(user => {
                    const isAtivo = user.ativo.toLowerCase() === 'sim';

                    return {
                        ...user,
                        opcoes: `
                                <button class="btn btn-${isAtivo ? 'danger' : 'success'} btn-sm rounded-circle btn-toggle-ativo" data-id="${user.id}" data-ativo="${isAtivo ? 'sim' : 'não'}" title="${isAtivo ? 'Desativar' : 'Ativar'} Usuário">
                                    <i class="bi bi-${isAtivo ? 'person-x' : 'person-check'}"></i>
                                </button>
                                &nbsp;
                                <button class="btn btn-warning btn-sm rounded-circle btn-editar" data-id="${user.id}" title="Editar Usuário">
                                    <i class="bi bi-pencil-square"></i>
                                </button>
                                `
                    };
                });
                setTableData(tableRows);
            });

        fetch(`http://localhost:3000/api/client/stats`, {
            credentials: 'include'
        })
            .then(async res => {

                if (!res.ok) {
                    const err = await res.json();
                    return await Promise.reject(err);
                }
                return res.json();
            })
            .then(data => {
                console.log(data);
                setQuantUsuarios(data.usersCount.quantUsuarios);
                setQuantUsuariosAtivos(data.activesCount.quantAtivos);
                setQuantUsuariosInativos(data.inactivesCount.quantInativos);
            });
    }, []);


    const columns = [
        { title: 'ID', data: 'id' },
        { title: 'Nome', data: 'usuario' },
        { title: 'Tipo', data: 'tipo' },
        {
            title: 'Ativo', data: 'ativo', createdCell: function (td, cellData) {
                if (cellData.toLowerCase() === 'não') {
                    td.className = 'table-danger';
                }
            }
        },
        { title: 'Data Criado', data: 'data_criado' },
        { title: 'Ultima Atualização', data: 'data_atualizado' },
        { title: 'Opções', data: 'opcoes' }
    ];



    return (
        <>
            <main className="bg-light-subtle">
                <Menu />
                <div className="content w-100 m-2 rounded">
                    <div className="container-fluid pt-3">
                        <div className='card'>
                            <div className="card-header">
                                <h5 className="card-title">Clientes</h5>
                            </div>
                            <div className='card-body'>
                                <div className="container-fluid">
                                    <div className="row mb-3">
                                        <div className="col-md-4">
                                            <div className="card text-dark ">{/*text-white bg-card-2*/}
                                                <div className="card-body">
                                                    <div className="row align-items-center w-100">
                                                        <div className="col">
                                                            <p className="card-text">
                                                                Total
                                                            </p>
                                                            <h3 className="card-title">{quantUsuarios}</h3>
                                                        </div>
                                                        <div className="col-auto border-1 border rounded">
                                                            <i className="bi bi-people fs-2"></i>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="col-md-4">
                                            <div className="card text-dark">{/*text-white bg-card-3*/}
                                                <div className="card-body">
                                                    <div className="row align-items-center w-100">
                                                        <div className="col">
                                                            <p className="card-text">
                                                                Ativos
                                                            </p>
                                                            <h3 className="card-title">{quantUsuariosAtivos}</h3>
                                                        </div>
                                                        <div className="col-auto border-1 border rounded">
                                                            <i className="bi bi-person-check fs-2"></i>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="col-md-4">
                                            <div className="card text-dark">{/*text-white bg-card-1*/}
                                                <div className="card-body">
                                                    <div className="row align-items-center w-100">
                                                        <div className="col">
                                                            <p className="card-text">
                                                                Desativados
                                                            </p>
                                                            <h3 className="card-title">{quantUsuariosInativos}</h3>
                                                        </div>
                                                        <div className="col-auto border-1 border rounded">
                                                            <i className="bi bi-person-x fs-2"></i>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="row mb-3">
                                        <div className="col-md-12 text-end">
                                            <Link to="/app/adicionarUsuarios" className="btn btn-primary"><i className="bi bi-person-add"></i> Adicionar Usuários</Link>
                                        </div>
                                    </div>
                                    <div className="row">
                                        <div className="col-md-12">
                                            <DataTable
                                                id="tabelaUsuarios"
                                                className="table table-bordered table-hover table-striped"
                                                options={{
                                                    responsive: true,
                                                    language: language,
                                                    // dom: "<'row mb-2'<'col-sm-6'B>>" +
                                                    //     "<'row mb-2'<'col-sm-6'l><'col-sm-6'f>>" +
                                                    //     "<'row'<'col-12'tr>>" +
                                                    //     "<'row mt-2'<'col-sm-6'i><'col-sm-6  d-flex justify-content-end'p>>",
                                                    // buttons: [
                                                    //     {
                                                    //         extend: 'copyHtml5',
                                                    //         text: 'Copiar',
                                                    //         className: 'btn btn-secondary',
                                                    //         exportOptions: { columns: [0, 1] },
                                                    //     },
                                                    //     {
                                                    //         extend: 'excelHtml5',
                                                    //         text: 'Excel',
                                                    //         className: 'btn btn-success',
                                                    //         exportOptions: { columns: [0, 1] },
                                                    //     },
                                                    //     {
                                                    //         extend: 'pdfHtml5',
                                                    //         text: 'PDF',
                                                    //         className: 'btn btn-danger',
                                                    //         exportOptions: { columns: [0, 1] },
                                                    //         orientation: 'landscape',
                                                    //         pageSize: 'A4',
                                                    //     },
                                                    //     {
                                                    //         extend: 'csvHtml5',
                                                    //         text: 'CSV',
                                                    //         className: 'btn btn-primary',
                                                    //         exportOptions: { columns: [0, 1] },
                                                    //     },
                                                    // ]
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
            </main >


        </>
    )
}