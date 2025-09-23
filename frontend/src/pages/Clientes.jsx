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
import 'datatables.net-responsive-bs5';
import 'datatables.net-select-bs5';

// --- Project-specific files ---
import language from '../assets/js/pt-BR.mjs';
import Swal from "sweetalert2";
import ReactDOM from "react-dom/client";
import FormularioEdicao from "../components/FormularioEdicaoClientes";


DataTablesCore.Buttons.jszip(jszip);
DataTablesCore.Buttons.pdfMake(pdfmake);

DataTable.use(DataTablesCore);

export default function Clientes() {
    const [tableData, setTableData] = useState([]);
    const [quantClientes, setQuantClientes] = useState(0);
    const [quantPlacasVinculadas, setQuantPlacasVinculadas] = useState(0);
    const [quantCreditos, setQuantCreditos] = useState(0);

    useEffect(() => {
        fetch('http://localhost:3000/api/client/all', {
            credentials: 'include'
        })
            .then(res => res.json())
            .then(data => {
                const tableRows = data.clientsRow.map(client => {
                    return {
                        ...client,
                        opcoes: `
                                <button class="btn btn-warning btn-sm rounded-circle btn-editar" data-id="${client.id}" title="Editar Cliente">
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
                // console.log(data);
                setQuantClientes(data.clientsCount.quantClientes);
                setQuantCreditos(data.creditsAmount.quantCreditos);
                setQuantPlacasVinculadas(data.platesCount.quantPlacas);
            });
    }, []);


    const columns = [
        { title: 'ID', data: 'id' },
        { title: 'CPF', data: 'cpf' },
        { title: 'Nome', data: 'nome' },
        { title: 'Quantidade de Créditos', data: 'creditos' },
        { title: 'Ultima Atualização', data: 'data_atualizado' },
        { title: 'Opções', data: 'opcoes' }
    ];


    useEffect(() => {

        const handleEditarClick = (event) => {
            const btn = event.target.closest('.btn-editar');
            if (btn) {
                const id = parseInt(btn.dataset.id);
                editarCliente(id);
            }
        };

        const tabela = document.getElementById('tabelaClientes');

        tabela?.addEventListener('click', handleEditarClick);

        return () => {
            tabela?.removeEventListener('click', handleEditarClick);
        };
    }, []);


    const editarCliente = (id) => {
        const swalContainer = document.createElement('div');
        const root = ReactDOM.createRoot(swalContainer);

        let latestFormData = {};

        fetch(`http://localhost:3000/api/client/${id}`, {
            credentials: 'include'
        })
            .then(async res => {
                if (res.status === 404) {
                    Swal.fire('Erro', 'Cliente não encontrado.', 'error');
                    return Promise.reject('Cliente não encontrado');
                }
                if (!res.ok) {
                    const err = await res.json();
                    return await Promise.reject(err);
                }
                return res.json();
            })
            .then(data => {
                // console.log(data);
                const nomeCliente = data.nome;
                const creditosCliente = data.creditos;
                const placasCliente = data.placas || [];

                root.render(<FormularioEdicao
                    dadosIniciais={{ nome: nomeCliente, quantCreditos: creditosCliente, placas: placasCliente }}
                    onChange={(data) => { latestFormData = data; }}
                />);


                Swal.fire({
                    title: `Editar Cliente ${id}`,
                    html: swalContainer,
                    showDenyButton: true,
                    confirmButtonText: 'Salvar',
                    denyButtonText: 'Cancelar',
                    reverseButtons: true,
                    preConfirm: () => {
                        const { nome, creditos, placas } = latestFormData;

                        if (!nome) {
                            Swal.showValidationMessage('Por favor, insira o nome do cliente.');
                            return false;
                        }

                        if (!creditos) {
                            Swal.showValidationMessage('Por favor, insira a quantidade de créditos do cliente.');
                            return false;
                        }

                        if (creditos * 100 < creditosCliente) {
                            Swal.showValidationMessage(`A quantidade de créditos não pode ser reduzida. Deve ser maior ou igual a ${(creditosCliente / 100).toFixed(2)}`);
                            return false;
                        }
                        console.log(placas );
                        if (!placas || placas.length === 0 || placas.some(p => !p.placa || !p.id_categoria)) {
                            Swal.showValidationMessage('Preencha todas as placas e categorias.');
                            return false;
                        }

                        return {
                            nome: nome,
                            creditos: creditos * 100,
                            placas: placas
                        };
                    },

                    didClose: () => {
                        root.unmount();
                    }
                }).then((result) => {
                    if (result.isConfirmed) {
                        if (result.value.creditos > creditosCliente) {
                            fetch(`http://localhost:3000/api/transaction/`, {
                                method: 'POST',
                                credentials: 'include',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ idCliente: id, valor: result.value.creditos - creditosCliente, tipo: 'a' })
                            });
                        }
                        fetch(`http://localhost:3000/api/client/${id}`, {
                            method: 'PUT',
                            credentials: 'include',
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({ nome: result.value.nome, creditos: result.value.creditos, placas: result.value.placas })
                        })
                            .then((response) => {
                                if (response.status === 200) {
                                    Swal.fire('', 'Cliente atualizado', 'success');
                                    setTableData(prev =>
                                        prev.map(client =>
                                            client.id === id ? {
                                                ...client, nome: result.value.nome, creditos: `R$ ${(result.value.creditos / 100).toFixed(2)}`
                                            } : client
                                        )
                                    );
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
                                            // console.log(data);
                                            setQuantClientes(data.clientsCount.quantClientes);
                                            setQuantCreditos(data.creditsAmount.quantCreditos);
                                            setQuantPlacasVinculadas(data.platesCount.quantPlacas);
                                        });

                                } else {

                                }
                            });
                    }
                });
            })
            .catch(err => {
                const errorMessage = err.message || 'Não foi possível carregar os dados do cliente.';
                Swal.fire('', errorMessage, 'error');
            });
    };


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
                                                                Clientes
                                                            </p>
                                                            <h3 className="card-title">{quantClientes}</h3>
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
                                                                Placas Vinculadas
                                                            </p>
                                                            <h3 className="card-title">{quantPlacasVinculadas}</h3>
                                                        </div>
                                                        <div className="col-auto border-1 border rounded">
                                                            <svg width="60" height="60" viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ícone de placa de carro">

                                                                <rect x="10" y="20" width="180" height="80" rx="10" ry="10" fill="#f3f6ff" stroke="#1f2937" strokeWidth="3" />

                                                                <rect x="18" y="28" width="164" height="64" rx="6" ry="6" fill="none" stroke="#1f2937" strokeWidth="2" strokeDasharray="0 0" />

                                                                <circle cx="30" cy="32" r="4" fill="#1f2937" />
                                                                <circle cx="170" cy="32" r="4" fill="#1f2937" />
                                                                <circle cx="30" cy="88" r="4" fill="#1f2937" />
                                                                <circle cx="170" cy="88" r="4" fill="#1f2937" />

                                                                <text x="100" y="72" textAnchor="middle" fontFamily="monospace" fontSize="32" fontWeight="700" fill="#111827" letterSpacing="2">
                                                                    ABC-1234
                                                                </text>
                                                            </svg>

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
                                                                Total de Créditos
                                                            </p>
                                                            <h3 className="card-title">R$ {(quantCreditos / 100).toFixed(2).replace('.', ',')}</h3>
                                                        </div>
                                                        <div className="col-auto border-1 border rounded">
                                                            <i className="bi bi-cash-coin fs-2"></i>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="row mb-3">
                                        <div className="col-md-12 text-end">
                                            <Link to="/app/adicionarClientes" className="btn btn-primary"><i className="bi bi-person-add"></i> Adicionar Clientes</Link>
                                        </div>
                                    </div>
                                    <div className="row">
                                        <div className="col-md-12">
                                            <DataTable
                                                id="tabelaClientes"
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