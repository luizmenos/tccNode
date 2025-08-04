import DataTable from 'datatables.net-react';
import DT from 'datatables.net-bs5';
import 'datatables.net-select-dt';
import 'datatables.net-responsive-dt';
import Menu from "../components/menu"
import { useState } from "react";

DataTable.use(DT);

export default function Usuarios() {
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
                                            <DataTable>
                                                <thead>
                                                    <tr>
                                                        <th>ID</th>
                                                        <th>Nome</th>
                                                        <th>Opções</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    <tr>
                                                        <td></td>
                                                        <td></td>
                                                        <td></td>
                                                    </tr>
                                                </tbody>
                                            </DataTable>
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