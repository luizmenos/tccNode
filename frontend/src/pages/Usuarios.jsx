import Menu from "../components/Menu";
import { useState, useEffect } from "react";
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

export default function Usuarios() {
    const [tableData, setTableData] = useState([]);
    const [quantUsuarios, setQuantUsuarios] = useState(0);
    const [quantUsuariosAtivos, setQuantUsuariosAtivos] = useState(0);
    const [quantUsuariosInativos, setQuantUsuariosInativos] = useState(0);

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

        fetch(`http://localhost:3000/api/get-users-stats`, {
            credentials: 'include'
        })
            .then(async res => {
                if (res.status === 204) {
                    return Promise.reject('Usuários não encontrados');
                }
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
                console.log(id);
                fetch(`http://localhost:3000/api/deactivate-user/${id}`, {
                    method: 'PUT',
                    credentials: 'include'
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
                fetch(`http://localhost:3000/api/activate-user/${id}`, {
                    method: 'PUT',
                    credentials: 'include'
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
        const swalContainer = document.createElement('div');

        const root = ReactDOM.createRoot(swalContainer);

        fetch(`http://localhost:3000/api/get-user/${id}`, {
            credentials: 'include'
        })
            .then(async res => {
                if (res.status === 404) {
                    Swal.fire('Erro', 'Usuário não encontrado.', 'error');
                    return Promise.reject('Usuário não encontrado');
                }
                if (!res.ok) {

                    const err = await res.json();
                    return await Promise.reject(err);
                }
                return res.json();
            })
            .then(data => {

                const tipoUsuario = data.tipo;
                const nomeUsuario = data.usuario;

                root.render(<FormularioEdicao dadosIniciais={{ tipo: tipoUsuario }} />);

                Swal.fire({
                    title: `Editar Usuário ${id} - ${nomeUsuario}`,
                    html: swalContainer,
                    showDenyButton: true,
                    confirmButtonText: 'Salvar',
                    denyButtonText: 'Cancelar',
                    reverseButtons: true,
                    preConfirm: () => {

                        const senha = document.getElementById('swal-input-senha').value;
                        const tipo = document.getElementById('swal-input-tipo').value;

                        if (!tipo) {
                            Swal.showValidationMessage('Por favor, selecione um tipo de usuário.');
                            return false;
                        }

                        return { senha, tipo };
                    },

                    didClose: () => {
                        root.unmount();
                    }
                }).then((result) => {
                    if (result.isConfirmed) {

                        // console.log("Dados para enviar para a API:", result.value);
                        // Swal.fire('Salvo!', 'O usuário foi atualizado com sucesso.', 'success');

                        fetch(`http://localhost:3000/api/update-user/${id}`, {
                            method: 'PUT',
                            credentials: 'include',
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({ senha: result.value.senha, tipo: result.value.tipo })
                        })
                            .then((response) => {
                                if (response.status === 200) {
                                    Swal.fire('', 'Usuário atualizado', 'success');
                                    if (result.value.tipo !== tipoUsuario) {
                                        setTableData(prev =>
                                            prev.map(user =>
                                                user.id === id ? {
                                                    ...user, tipo: result.value.tipo == 'o' ? 'Operador' : 'Financeiro'
                                                } : user
                                            )
                                        );
                                    }

                                }
                            });
                    }
                });
            })
            .catch(err => {
                const errorMessage = err.message || 'Não foi possível carregar os dados do usuário.';
                Swal.fire('', errorMessage, 'error');
            });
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