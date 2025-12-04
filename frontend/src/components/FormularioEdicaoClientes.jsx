import React, { useState, useEffect } from 'react';
import CurrencyInput from 'react-currency-input-field';

const FormularioEdicao = ({ dadosIniciais, onChange }) => {
    const [formData, setFormData] = useState({
        nome: dadosIniciais?.nome || '',
        creditos: (dadosIniciais?.quantCreditos / 100).toFixed(2) || 0.00,
        placas: dadosIniciais?.placas?.length > 0
            ? dadosIniciais.placas
            : [{ placa: "", id_categoria: "" }]
    });

    // console.log(dadosIniciais);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevState => ({
            ...prevState,
            [name]: value
        }));
    };

    useEffect(() => {
        if (onChange) {
            onChange(formData);
        }
    }, [formData, onChange]);

    const [categories, setCategories] = useState([]);

    const handleCurrencyChange = (valor, name) => {
        setFormData((prev) => ({ ...prev, [name]: valor }));
    };

    const handlePlacaChange = (index, value) => {
        const novasPlacas = [...formData.placas];
        novasPlacas[index] = { ...novasPlacas[index], placa: value.toUpperCase().replace(/[^A-Z0-9]/g, "") };
        setFormData({ ...formData, placas: novasPlacas });
    };

    const handleCategoriaChange = (index, value) => {
        const novasPlacas = [...formData.placas];
        novasPlacas[index] = { ...novasPlacas[index], id_categoria: value };
        setFormData({ ...formData, placas: novasPlacas });
    };


    const adicionarPlaca = () => {
        setFormData({
            ...formData,
            placas: [...formData.placas, { id: null, placa: "", id_categoria: "" }],
        });
    };

    const removerPlaca = (index) => {
        const novasPlacas = formData.placas.filter((_, i) => i !== index);
        setFormData({ ...formData, placas: novasPlacas });
    };

    const [errors, setErrors] = useState({});

    const handleBlur = (valor, index) => {
        const regexAntiga = /^[A-Z]{3}[0-9]{4}$/;
        const regexMercosul = /^[A-Z]{3}[0-9][A-Z][0-9]{2}$/;

        if (!regexAntiga.test(valor) && !regexMercosul.test(valor)) {
            setErrors(prev => ({ ...prev, [index]: "Placa inválida" }));
        } else {
            setErrors(prev => {
                const newErr = { ...prev };
                delete newErr[index];
                return newErr;
            });
        }
    };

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

    return (
        <div className="container-fluid">
            <form >
                <div className="row text-start">
                    <div className="col-md-6">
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
                            id="swal-input-nome"
                        />
                    </div>
                    <div className="col-md-6">
                        <label className="form-label">Créditos</label>
                        <CurrencyInput
                            id="swal-input-creditos"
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
                            min={formData.creditos}
                            required
                        />
                    </div>
                </div>
                <div className="row mt-3 text-start">
                    <div className="col-md-12">
                        <label className="form-label">Placas do Cliente</label>
                        {formData.placas.map((item, index) => (
                            <div key={index} className="input-group mb-2">
                                <input
                                    type="text"
                                    value={item.placa}
                                    onChange={(e) => handlePlacaChange(index, e.target.value.toUpperCase())}
                                    className={`form-control ${errors[index] ? "is-invalid" : ""}`}
                                    placeholder="AAA1234 ou AAA1A11"
                                    onBlur={() => handleBlur(item.placa, index)}
                                    maxLength={7}
                                    required
                                />

                                <select
                                    className="form-select"
                                    value={item.id_categoria}
                                    onChange={(e) => handleCategoriaChange(index, e.target.value)}
                                    required
                                >
                                    <option value='' hidden>Selecione categoria</option>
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
                                {errors[index] && <div className="invalid-feedback">{errors[index]}</div>}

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
            </form >
        </div >
    );
};

export default FormularioEdicao;