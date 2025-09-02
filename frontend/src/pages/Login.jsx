import { useState } from 'react'
// import PropTypes from 'prop-types';

import Swal from 'sweetalert2'
import { useNavigate } from 'react-router-dom';



export default function Login() {

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        usuario: '',
        senha: '',
    });

    const [mostrarSenha, setMostrarSenha] = useState(false);


    const toggleMostrarSenha = () => {
        setMostrarSenha(!mostrarSenha);
    };

    const validar = async (e) => {

        try {
            e.preventDefault();
            for (const campo in formData) {
                if (formData[campo].trim() === '') {
                    Swal.fire('',
                        `O campo ${campo.charAt(0).toUpperCase() + campo.slice(1)} nÃ£o pode estar vazio`,
                        'warning'
                    );
                    return;
                }
            }

            const response = await fetch('http://localhost:3000/api/auth/login', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) })

            const data = await response.json();


            if (!response.ok) {

                // console.log(errorData);

                throw new Error(data.erro || 'Ocorreu um erro desconhecido');
            }

            // setToken(data)
            navigate('./app/painel');

        } catch (error) {
            Swal.fire('', `${error.message}`, `warning`);
        }
    }

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };


    return (
        <>
            <div className="wrapper loginWrapper">
                <div className="left-side">
                    {/* <div className="logo">
                        <img src="img/uriquest-high-resolution-logo-white-transparent.png" className="img-fluid" />
                    </div> */}

                    <div className="text">
                        <h3 className="text-white h3">
                            Estacionamento: Vagas rápidas,<br /> descobertas certas!
                        </h3>
                    </div>
                </div>
                <div className="right-side d-flex justify-content-center align-items-center">
                    <div className="container-fluid d-flex justify-content-center align-items-center">
                        <div className="row w-100 d-flex justify-content-center">
                            {/* <div className="logo logo-dir">
                                <img src="img/uriquest-high-resolution-logo-white-transparent.png" className="img-fluid" />
                            </div> */}
                            <div className="login-area">

                                <form onSubmit={validar}>
                                    <img className='img-fluid' src='src/assets/images/LogoVertical.png' style={{maxWidth : '300px'}}/>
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
                    NÃ£o possui cadastro?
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

// Login.propTypes = {
//     setToken: PropTypes.func.isRequired
// }