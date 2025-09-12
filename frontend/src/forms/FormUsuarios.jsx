import { useState } from "react";
import Menu from "../components/Menu";
import { useNavigate } from 'react-router-dom';
import Swal from "sweetalert2";
export default function FormUsuarios() {

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        usuario: '',
        senha: '',
        tipo: ''
    });

    const [mostrarSenha, setMostrarSenha] = useState(false);

    const validar = (e) => {
        e.preventDefault();
        for (const campo in formData) {
            if (formData[campo].trim() === '') {
                Swal.fire('',
                    `O campo ${campo.charAt(0).toUpperCase() + campo.slice(1)} não pode estar vazio`,
                    'warning'
                );
                return;
            }
        }
        fetch('http://localhost:3000/api/user/', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) })
            .then((response) => {
                if (response.status === 200) {
                    // console.log(response);
                    Swal.fire('', `Registro inserido com sucesso`, `success`).then(() => {
                        navigate('../app/usuarios');
                    });
                } else {
                    Swal.fire('', `${response.message}`, `${response.statSwal}`);
                }
            });
    }

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const retornar = () => {
        navigate('../app/usuarios');
    }

    const toggleMostrarSenha = () => {
        setMostrarSenha(!mostrarSenha);
    };
    return (
        <>
            <main className="bg-light-subtle">
                <Menu />
                <div className="content w-100 m-2 rounded">
                    <div className="container-fluid pt-3">
                        <div className='card'>
                            <div className="card-header">
                                <h5 className="card-title">Adicionar Usuário</h5>
                            </div>
                            <div className='card-body'>
                                <form onSubmit={validar} className="container-fluid">
                                    <div className="row">
                                        <div className="col-md-4">
                                            <label className="form-label">Usu&aacute;rio</label>
                                            <input name='usuario' type="text" onChange={handleChange} value={formData.usuario} className="form-control" autoComplete="off" required maxLength="20" />

                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label">Senha</label>
                                            <div className="input-group">
                                                <input name='senha' type={`${mostrarSenha ? 'text' : 'password'}`} className="form-control" value={formData.senha} onChange={handleChange} required autoComplete="off" maxLength="100" />
                                                <span className="input-group-text"> <i className={`bi ${mostrarSenha ? 'bi-eye-slash' : 'bi-eye'} `} onClick={toggleMostrarSenha} style={{ cursor: 'pointer' }}></i></span>
                                            </div>
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label">Tipo</label>
                                            <select name="tipo" className="form-select" onChange={handleChange} required>
                                                <option hidden>Selecione</option>
                                                <option value='o'>Operador</option>
                                                <option value='f'>Financeiro</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className="row mt-3">
                                        <div className="col-md-12 text-end">
                                            <button className="btn btn-secondary me-2" type="button" onClick={retornar}>Retornar</button>
                                            <button className="btn btn-primary">Confirmar</button>
                                        </div>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div >
            </main >
        </>
    )

}