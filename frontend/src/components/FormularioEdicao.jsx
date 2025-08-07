import React, { useState } from 'react';

const FormularioEdicao = ({ dadosIniciais }) => {
    const [formData, setFormData] = useState({
        senha: '',
        tipo: dadosIniciais?.tipo || ''
    });

    const [mostrarSenha, setMostrarSenha] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevState => ({
            ...prevState,
            [name]: value
        }));
    };

    const toggleMostrarSenha = () => {
        setMostrarSenha(prevState => !prevState);
    };

    return (
        <div className="container-fluid">
            <form className="row text-start">
                <div className="col-md-6">
                    <label className="form-label">Senha</label>
                    <div className="input-group">

                        <input
                            id="swal-input-senha"
                            name="senha"
                            type={mostrarSenha ? 'text' : 'password'}
                            className="form-control"
                            value={formData.senha}
                            onChange={handleChange}
                            autoComplete="new-password"
                            maxLength="100"
                            autoFocus
                        />
                        <span className="input-group-text">
                            <i
                                className={`bi ${mostrarSenha ? 'bi-eye-slash' : 'bi-eye'}`}
                                onClick={toggleMostrarSenha}
                                style={{ cursor: 'pointer' }}
                            ></i>
                        </span>
                    </div>
                </div>
                <div className="col-md-6">
                    <label className="form-label">Tipo</label>
                    <select
                        id="swal-input-tipo"
                        name="tipo"
                        className="form-select"
                        value={formData.tipo}
                        onChange={handleChange}
                    >
                        <option value="" hidden>Selecione</option>
                        <option value="o">Operador</option>
                        <option value="f">Financeiro</option>
                    </select>
                </div>
            </form>
        </div>
    );
};

export default FormularioEdicao;