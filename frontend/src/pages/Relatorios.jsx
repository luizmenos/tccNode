import Menu from "../components/Menu"
import { useState, useEffect } from "react";


export default function Relatorios() {


    return (
        <main className="bg-light-subtle">
            <Menu />
            <div className="content w-100 m-2 rounded">
                <div className="container-fluid pt-3">
                    <div className='card'>
                        <div className="card-header">
                            <h5 className="card-title">Relatórios</h5>
                        </div>
                        <div className='card-body'>
                            <div className="container-fluid">
                                <div className="row mb-3">

                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </main>

    )
}