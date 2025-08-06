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
import Swal from "sweetalert2";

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

    const desativarUsuario = (id) => {
        Swal.fire({
            text: `Você tem certeza de que deseja desativar o usuário ID ${id}?`,
            showDenyButton: true,
            reverseButtons: true,
            denyButtonText: 'Cancelar',
            confirmButtonText: 'Confirmar',
            icon: 'question'
        }).then((result) => {
            if (result.isConfirmed) {
                fetch('http://localhost:3000/api/deactivate-user', {
                    method: 'POST',
                    credentials: 'include',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ user: id })
                })
                    .then((response) => {
                        if (response.status === 200) {
                            Swal.fire('', 'Usuário desativado', 'success');
                            setTableData(prev =>
                                prev.map(user =>
                                    user.id === id ? {
                                        ...user, ativo: 'Não',
                                        opcoes: `
                                        <button class="btn btn-success btn-sm rounded-circle btn-toggle-ativo" data-id="${user.id}" data-ativo="nao" title="Ativar Usuário">
                                            <i class="bi bi-person-check"></i>
                                        </button>
                                        &nbsp;
                                        <button class="btn btn-warning btn-sm rounded-circle btn-editar" data-id="${user.id}" title="Editar Usuário">
                                            <i class="bi bi-pencil-square"></i>
                                        </button>
                                        `

                                    } : user
                                )
                            );
                        } else {
                            Swal.fire('', 'Erro ao desativar usuário', 'error');
                        }
                    })
                    .catch(() => {
                        Swal.fire('', 'Erro ao conectar com o servidor', 'error');
                    });
            }
        });
    };

    const ativarUsuario = (id) => {
        Swal.fire({
            text: `Deseja reativar o usuário ID ${id}?`,
            showDenyButton: true,
            reverseButtons: true,
            denyButtonText: 'Cancelar',
            confirmButtonText: 'Confirmar',
            icon: 'question'
        }).then((result) => {
            if (result.isConfirmed) {
                fetch('http://localhost:3000/api/activate-user', {
                    method: 'POST',
                    credentials: 'include',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ user: id })
                })
                    .then((response) => {
                        if (response.status === 200) {
                            Swal.fire('', 'Usuário ativado', 'success');
                            setTableData(prev =>
                                prev.map(user =>

                                    user.id === id ? {
                                        ...user, ativo: 'Sim', opcoes: `
                                        <button class="btn btn-danger btn-sm rounded-circle btn-toggle-ativo" data-id="${user.id}" data-ativo="sim" title="Desativar Usuário">
                                            <i class="bi bi-person-x"></i>
                                        </button>
                                        &nbsp;
                                        <button class="btn btn-warning btn-sm rounded-circle btn-editar" data-id="${user.id}" title="Editar Usuário">
                                            <i class="bi bi-pencil-square"></i>
                                        </button>
                                        ` } : user
                                )
                            );
                        } else {
                            Swal.fire('', 'Erro ao ativar usuário', 'error');
                        }
                    })
                    .catch(() => {
                        Swal.fire('', 'Erro ao conectar com o servidor', 'error');
                    });
            }
        });
    };

    const editarUsuario = (id) => {
        // aqui você pode abrir um modal, redirecionar ou o que quiser
        console.log('Editar usuário', id);
    };


    useEffect(() => {
        const handleToggleAtivo = (event) => {
            const btn = event.target.closest('.btn-toggle-ativo');
            if (btn) {
                const id = parseInt(btn.dataset.id);
                const isAtivo = btn.dataset.ativo === 'sim';

                if (isAtivo) {
                    desativarUsuario(id);
                } else {
                    ativarUsuario(id);
                }
            }
        };

        const tabela = document.getElementById('tabelaUsuarios');
        tabela?.addEventListener('click', handleToggleAtivo);

        return () => {
            tabela?.removeEventListener('click', handleToggleAtivo);
        };
    }, []);

    useEffect(() => {

        const handleEditarClick = (event) => {
            const btn = event.target.closest('.btn-editar');
            if (btn) {
                const id = parseInt(btn.dataset.id);
                editarUsuario(id);
            }
        };

        const tabela = document.getElementById('tabelaUsuarios');

        tabela?.addEventListener('click', handleEditarClick);

        return () => {
            tabela?.removeEventListener('click', handleEditarClick);
        };
    }, []);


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
                                    <div className="row mb-3">
                                        <div className="col-md-12 text-end">
                                            <a href="adicionarUsuarios" className="btn btn-primary"><i className="bi bi-person-add"></i> Adicionar Usuários</a>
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
            </main>

        </>
    )
}