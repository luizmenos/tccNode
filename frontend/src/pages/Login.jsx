import { useState, useEffect } from 'react'

import Swal from 'sweetalert2'
import withReactContent from 'sweetalert2-react-content'
import '../assets/styles/App.css'
import "../assets/styles/bootstrap.min.css"
import "../assets/styles/bootstrap-icons.min.css"

import { useNavigate } from 'react-router-dom'

export default function Login() {

    useEffect(() => {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'src/index.css'; 
        link.id = 'link-index';
        document.head.appendChild(link);

        return () => {
            const existingLink = document.getElementById('link-index');
            if (existingLink) {
                existingLink.remove();
            }
        };
    }, []);

    const [formData, setFormData] = useState({
        usuario: '',
        senha: '',
    });

    const [mostrarSenha, setMostrarSenha] = useState(false);

    const navigate = useNavigate();

    const toggleMostrarSenha = () => {
        setMostrarSenha(!mostrarSenha);
    };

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
        fetch('http://localhost:3000/api/login', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) })
            .then((response) => {
                if (response.status === 200) {
                    navigate('./Painel')
                } else {
                    Swal.fire('', `${response.erro}`, `${response.statSwal}`);
                }
            });
    }

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };


    return (
        <>
            <div className="wrapper">
                <div className="left-side">
                    <div className="logo">
                        <img src="img/uriquest-high-resolution-logo-white-transparent.png" className="img-fluid" />
                    </div>

                    <div className="text">
                        <h3 className="text-white h3">Estacionamento: Tralalero Tralala, <br />Descobrindo Placas!</h3>
                    </div>
                </div>
                <div className="right-side d-flex justify-content-center align-items-center">
                    <div className="container-fluid d-flex justify-content-center align-items-center">
                        <div className="row w-100 d-flex justify-content-center">
                            <div className="logo logo-dir">
                                <img src="img/uriquest-high-resolution-logo-white-transparent.png" className="img-fluid" />
                            </div>
                            <div className="login-area">

                                <form onSubmit={validar}>
                                    <h5 className="text-white">Entre abaixo com seu Usuário e Senha</h5>
                                    <div className="input-group-s">
                                        <input name='usuario' type="text" onChange={handleChange} value={formData.usuario} className="text-white" autoComplete="off" required maxLength="20" />
                                        <span className="highlight"></span>
                                        <i className="bi bi-person position-absolute text-white" style={{ right: 0, bottom: 0 }}></i>
                                        <label>Usu&aacute;rio</label>
                                    </div>

                                    <div className="input-group-s">
                                        <input name='senha' type={`${mostrarSenha ? 'text' : 'password'}`} className="text-white" value={formData.senha} onChange={handleChange} required autoComplete="off" maxLength="100" />
                                        <span className="highlight"></span>
                                        <i className={`bi ${mostrarSenha ? 'bi-eye-slash' : 'bi-eye'} position-absolute text-white`} onClick={toggleMostrarSenha} style={{ cursor: 'pointer', right: 0, bottom: 0 }}></i>
                                        <label>Senha</label>
                                    </div>
                                    {/*
                  <a className="float-start text-white" href="cadastro" id="sign-up">
                    Não possui cadastro?
                  </a>
                            */ }
                                    <button className="fancy w-100" type="submit">
                                        <span className="top-key"></span>
                                        <span className="text-button">Login</span>
                                        <span className="bottom-key-1"></span>
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

        </>
    )
}
