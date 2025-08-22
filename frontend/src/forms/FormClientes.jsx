import { useState } from "react";
import Menu from "../components/Menu";
import { useNavigate } from 'react-router-dom';
import Swal from "sweetalert2";
import InputMask from "@mona-health/react-input-mask";

export default function FormClientes() {

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        cpf: "",
        nome: "",
        creditos: "",
        placas: [""],
    });


    const handlePlacaChange = (index, value) => {
        const novasPlacas = [...formData.placas];
        novasPlacas[index] = value.toUpperCase();
        setFormData({ ...formData, placas: novasPlacas });
    };

    const adicionarPlaca = () => {
        setFormData({ ...formData, placas: [...formData.placas, ""] });
    };

    const removerPlaca = (index) => {
        const novasPlacas = formData.placas.filter((_, i) => i !== index);
        setFormData({ ...formData, placas: novasPlacas });
    };

    const validar = async (e) => {
        e.preventDefault();

        if (!formData.nome.trim() || !formData.cpf.trim()) {
            Swal.fire("Atenção", "Preencha todos os campos obrigatórios", "warning");
            return;
        }

        try {
            const response = await fetch("http://localhost:3000/api/client/", {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...formData,
                    creditos: Number(formData.creditos) * 100,
                }),
            });

            if (response.ok) {
                Swal.fire("Sucesso", "Registro inserido com sucesso", "success").then(
                    () => {
                        navigate("/app/clientes");
                    }
                );
            } else {
                const data = await response.json();
                Swal.fire("Erro", data.message || "Erro ao salvar cliente", "error");
            }
        } catch (err) {
            Swal.fire("Erro", "Falha de conexão com servidor", "error");
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const retornar = () => {
        navigate('app/clientes');
    }

    return (

        <main className="bg-light-subtle">
            <Menu />
            <div className="content w-100 m-2 rounded">
                <div className="container-fluid pt-3">
                    <div className="card">
                        <div className="card-header">
                            <h5 className="card-title">Adicionar Cliente</h5>
                        </div>
                        <div className="card-body">
                            <form onSubmit={validar} className="container-fluid">
                                <div className="row">
                                    {/* Nome */}
                                    <div className="col-md-4">
                                        <label className="form-label">Nome</label>
                                        <input
                                            name="nome"
                                            type="text"
                                            onChange={handleChange}
                                            value={formData.nome}
                                            className="form-control"
                                            autoComplete="off"
                                            required
                                            maxLength="50"
                                        />
                                    </div>

                                    <div className="col-md-4">
                                        <label className="form-label">CPF</label>

                                        <InputMask
                                            mask="999.999.999-99"
                                            name="cpf"
                                            className="form-control"
                                            value={formData.cpf}
                                            onChange={handleChange}
                                            required
                                            autoComplete="off"
                                        />
                                    </div>

                                    <div className="col-md-4">
                                        <label className="form-label">Créditos (R$)</label>
                                        <InputMask
                                            mask="99999.99"
                                            value={formData.creditos}
                                            onChange={handleChange}
                                        >
                                            <input
                                                type="text"
                                                name="creditos"
                                                className="form-control"
                                                required
                                                autoComplete="off"
                                            />
                                        </InputMask>
                                    </div>
                                </div>

                                <div className="row mt-3">
                                    <div className="col-md-12">
                                        <label className="form-label">Placas do Cliente</label>
                                        {formData.placas.map((placa, index) => (
                                            <div key={index} className="input-group mb-2">
                                                <input
                                                    type="text"
                                                    value={placa}
                                                    onChange={(e) =>
                                                        handlePlacaChange(index, e.target.value)
                                                    }
                                                    className="form-control"
                                                    placeholder="AAA-1234"
                                                    maxLength="8"
                                                />
                                                <button
                                                    type="button"
                                                    className="btn btn-danger"
                                                    onClick={() => removerPlaca(index)}
                                                    disabled={formData.placas.length === 1}
                                                >
                                                    Remover
                                                </button>
                                            </div>
                                        ))}
                                        <button
                                            type="button"
                                            className="btn btn-outline-primary"
                                            onClick={adicionarPlaca}
                                        >
                                            + Adicionar Placa
                                        </button>
                                    </div>
                                </div>

                                <div className="row mt-3">
                                    <div className="col-md-12 text-end">
                                        <button
                                            className="btn btn-secondary me-2"
                                            type="button"
                                            onClick={retornar}
                                        >
                                            Retornar
                                        </button>
                                        <button className="btn btn-primary">Confirmar</button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </main>

    )

}