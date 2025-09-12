import { useEffect, useState } from "react";
import Menu from "../components/Menu";
import { useNavigate } from 'react-router-dom';
import Swal from "sweetalert2";
import InputMask from "@mona-health/react-input-mask";
import CurrencyInput from 'react-currency-input-field';
import React from "react";

export default function FormClientes() {

    function validarCPF(cpf) {
        if (!cpf) return false;


        cpf = cpf.replace(/\D/g, "");


        if (cpf.length !== 11) return false;


        if (/^(\d)\1+$/.test(cpf)) return false;


        let soma = 0;
        for (let i = 0; i < 9; i++) {
            soma += parseInt(cpf.charAt(i)) * (10 - i);
        }
        let resto = (soma * 10) % 11;
        if (resto === 10 || resto === 11) resto = 0;
        if (resto !== parseInt(cpf.charAt(9))) return false;

        soma = 0;
        for (let i = 0; i < 10; i++) {
            soma += parseInt(cpf.charAt(i)) * (11 - i);
        }
        resto = (soma * 10) % 11;
        if (resto === 10 || resto === 11) resto = 0;
        if (resto !== parseInt(cpf.charAt(10))) return false;

        return true;
    }

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        cpf: "",
        nome: "",
        creditos: 0.00,
        placas: [{ placa: "", categoria: "" }],
    });

    const [categories, setCategories] = useState([]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };




    const handleCategoriaChange = (index, value) => {
        const novasPlacas = [...formData.placas];
        novasPlacas[index].categoria = value;
        setFormData({ ...formData, placas: novasPlacas });
    };

    const handlePlacaChange = (index, value) => {
        const novasPlacas = [...formData.placas];
        novasPlacas[index] = {
            ...novasPlacas[index],
            placa: value.toUpperCase().replace(/[^A-Z0-9]/g, ""),
        };
        setFormData({ ...formData, placas: novasPlacas });
    };

    const handleBlur = (valor) => {
        if (!valor) return;

        const placa = valor.toUpperCase();

        const regexAntiga = /^[A-Z]{3}[0-9]{4}$/;          // AAA1111
        const regexMercosul = /^[A-Z]{3}[0-9][A-Z][0-9]{2}$/; // AAA1A11

        if (!regexAntiga.test(placa) && !regexMercosul.test(placa)) {
            Swal.fire({
                icon: 'warning',
                html: "Placa inválida<br> Deve seguir os padrões: <br> <strong>AAA1234</strong> ou <strong>AAA1A11</strong>"
            });
            return false;
        }
    };

    const adicionarPlaca = () => {
        setFormData({
            ...formData,
            placas: [...formData.placas, { placa: "", categoria: "" }],
        });
    };

    const removerPlaca = (index) => {
        const novasPlacas = formData.placas.filter((_, i) => i !== index);
        setFormData({ ...formData, placas: novasPlacas });
    };

    const handleCurrencyChange = (valor, name) => {
        setFormData((prev) => ({ ...prev, [name]: valor }));
    };

    const validar = async (e) => {
        e.preventDefault();

        const creditosCentavos = parseFloat(formData.creditos.replace(',', '.')) * 100;

        if (!formData.nome.trim()) {
            Swal.fire("", "Preencha o campo Nome", "warning");
            return;
        }

        if (!validarCPF(formData.cpf.trim())) {
            Swal.fire("", "Preencha o campo CPF corretamente", "warning");
            return;
        }

        if (creditosCentavos < 100) {
            Swal.fire("", "O valor mínimo de créditos é R$ 1,00", "warning");
            return;
        }

        if (formData.placas.length == 0) {
            Swal.fire("", "É necessário vincular pelo menos 1 placa ao cliente", "warning");
            return;
        } else {

            const regexAntiga = /^[A-Z]{3}[0-9]{4}$/;
            const regexMercosul = /^[A-Z]{3}[0-9][A-Z][0-9]{2}$/;
            for (const element of formData.placas) {
                if (!regexAntiga.test(element.placa.toUpperCase()) && !regexMercosul.test(element.placa.toUpperCase())) {
                    Swal.fire({
                        icon: 'warning',
                        html: "Placa inválida<br> Deve seguir os padrões: <br> <strong>AAA1234</strong> ou <strong>AAA1A11</strong>"
                    });
                    return;
                }
                if (element.categoria === '') {
                    Swal.fire({
                        icon: 'warning',
                        html: "Categoria de Veículo inválida"
                    });
                    return;
                }
            }
        }


        try {
            const response = await fetch("http://localhost:3000/api/client/", {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...formData,
                    creditos: creditosCentavos,
                }),
            });

            const data = await response.json();

            if (response.ok) {

                try {
                    console.log(data.id);
                    const responsePlates = await fetch("http://localhost:3000/api/client/plates/", {
                        method: 'POST',
                        credentials: 'include',
                        headers: { "Content-Type": 'application/json' },
                        body: JSON.stringify({
                            ...formData,
                            idCliente: data.id
                        }),
                    });
                    if (responsePlates.ok) {
                        Swal.fire("Sucesso", "Registro inserido com sucesso", "success").then(
                            () => {
                                navigate("../app/clientes");
                            }
                        );
                    } else {
                        const dataPlates = await responsePlates.json();
                        Swal.fire('', `Ocorreu um erro ao vincular as placas ao cliente: ${dataPlates.message}` || "Ocorreu um erro inesperado", "error");

                    }

                } catch (err) {
                    Swal.fire("Erro", "Falha de conexão com servidor", "error");
                }

            } else {
                Swal.fire("Erro", data.message || "Erro ao salvar cliente", "error");
            }
        } catch (err) {
            Swal.fire("Erro", "Falha de conexão com servidor", "error");
        }
    };


    const retornar = () => {
        navigate('../app/clientes');
    }


    useEffect(() => {
        fetch("http://localhost:3000/api/category/all", {
            credentials: "include",
        })
            .then((res) => res.json())
            .then((data) => {

                setCategories(
                    data.categoriesRows.map((c) => ({
                        ...c
                    }))
                );
            })
    }, []);
    // console.log(categories);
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
                                        <label className="form-label">Créditos (<strong>Ex: R$ 10,00</strong>)</label>
                                        <CurrencyInput
                                            name="creditos"
                                            placeholder="Ex: 10,00"
                                            decimalsLimit={2}
                                            decimalSeparator=","
                                            disableGroupSeparators
                                            disableAbbreviations
                                            prefix="R$ "
                                            value={formData.creditos}
                                            onValueChange={handleCurrencyChange}
                                            className="form-control"
                                            inputMode="numeric"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="row mt-3">
                                    <div className="col-md-12">
                                        <label className="form-label">Placas do Cliente</label>
                                        {formData.placas.map((item, index) => (
                                            <div key={index} className="input-group mb-2">
                                                <input
                                                    type="text"
                                                    value={item.placa}
                                                    onChange={(e) => handlePlacaChange(index, e.target.value.toUpperCase())}
                                                    onBlur={() => handleBlur(item.placa)}
                                                    className="form-control"
                                                    placeholder="AAA1234 ou AAA1A11"
                                                    maxLength={7}
                                                    required
                                                />

                                                <select
                                                    className="form-select"
                                                    value={item.categoria}
                                                    onChange={(e) => handleCategoriaChange(index, e.target.value)}
                                                    required
                                                >
                                                    <option hidden>Selecione categoria</option>
                                                    {categories.map((cat) => (
                                                        <option key={cat.id} value={cat.id}>
                                                            {cat.nome.charAt(0).toUpperCase() + cat.nome.slice(1)}
                                                        </option>
                                                    ))}
                                                </select>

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