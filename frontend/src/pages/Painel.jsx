import Swal from "sweetalert2";
import Menu from "../components/Menu"
import YoloViewer from "../components/YoloViewer"
import YoloViewerTraseiro from "../components/YoloViewerTraseiro";
import { useState } from "react";

export default function Painel() {
  const [placa, setPlaca] = useState('');
  const [placaSaida, setPlacaSaida] = useState('');

  const [tipoVeiculo, setTipoVeiculo] = useState('');

  const [yoloAtivo, setYoloAtivo] = useState(true);
  const [yoloAtivoSaida, setYoloAtivoSaida] = useState(true);

  function validarPlaca(placa) {
    const regex = /^[A-Za-z]{3}[0-9]{4}$|^[A-Za-z]{3}[0-9][A-Za-z][0-9]{2}$/;

    return regex.test(placa);
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validarPlaca(placa)) {
      return false;
    }

    const response = await fetch('http://localhost:3000/api/plate/', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ placa: placa, tipoVeiculo: tipoVeiculo }) })

    const data = await response.json();

    if (!response.ok) {
      Swal.fire('', data.message, 'warning');
      throw new Error(data.message || 'Ocorreu um erro desconhecido');
    }

    const qrCodeUrl = `https://quickchart.io/qr?text=${data.uuid}`;

    Swal.fire({
      title: '🎟️ Ticket de Estacionamento',
      html: `
      <div style="text-align: left; font-size: 15px;">
        <p><b>Placa:</b> ${placa}</p>
        <p><b>Tipo de veículo:</b> ${tipoVeiculo}</p>
        <p><b>Horário de entrada:</b> ${data.horario}</p>
        <div style="text-align: center; margin: 15px 0;">
          <img src="${qrCodeUrl}" alt="QR Code" />
          <p style="font-size: 12px; color: gray;">Identificador: ${data.uuid}</p>
        </div>
        <hr>
        <p style="font-size: 14px; color: #555;">
          ⏱️ 15 min de tolerância grátis<br>
          💰 Valor por hora: R$ X,00<br>
          📌 O pagamento deverá ser realizado na saída
        </p>
      </div>
    `,
      confirmButtonText: 'OK',
      width: 400,
      customClass: {
        popup: 'rounded-xl shadow-lg'
      }
    });


    // console.log("Placa enviada:", placa);
    setYoloAtivo(true);
    setPlaca("");
    setTipoVeiculo("");
  };

  const handleSubmitSaida = async (e) => {
    e.preventDefault();

    if (!validarPlaca(placa)) {
      return false;
    }

    const response = await fetch('http://localhost:3000/api/plate/exit', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ placa: placaSaida }) })

    const data = await response.json();

    if (!response.ok) {
      Swal.fire('', data.message || 'Ocorreu um erro desconhecido', 'warning');
      throw new Error(data.message || 'Ocorreu um erro desconhecido');
    }


    const creditsResponse = await fetch(`http://localhost:3000/api/clients/${placaSaida}/credits`)

    console.log("Placa enviada:", placaSaida);
    setYoloAtivoSaida(true);
    setPlacaSaida("");
  };

  const handlePlacaDetectada = (placaDetectada) => {
    setPlaca(placaDetectada);
    setYoloAtivo(false);
  };

  const handlePlacaDetectadaSaida = (placaDetectada) => {
    setPlacaSaida(placaDetectada);
    setYoloAtivoSaida(false);
  };


  return (
    <main className="bg-light-subtle">
      <Menu />
      <div className="content w-100 m-2 rounded">
        <div className="container-fluid pt-3">
          <div className="card">
            <div className="card-header">
              <h5 className="card-title">Lançamento de Entradas </h5>
            </div>
            <div className="card-body">
              <div className="container-fluid">
                <div className="row">
                  <div className="col-md-6 pb-3">
                    <div className="card shadow-sm">
                      <div className="card-header">
                        <h5 className="card-title">Visualização da Câmera <strong>Entrada</strong> em Tempo Real</h5>
                      </div>
                      <div className="card-body d-flex justify-content-center align-items-center">
                        <div className="container-fluid">
                          <div className="row">
                            <div className="col-md-12">
                              {yoloAtivo && <YoloViewer
                                onPlacaDetectada={(placa, tipo) => {
                                  handlePlacaDetectada(placa);
                                  setTipoVeiculo(tipo);
                                }}
                              />
                              }
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-12 d-flex justify-content-center">
                              <form onSubmit={handleSubmit}>
                                <div className="plate-field">
                                  <input autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck="false" type="text" name="placa" value={placa} id="plate-input" maxLength="7" placeholder="PLACA" onChange={e => setPlaca(e.target.value)} />
                                </div>
                                <button className="btn btn-outline-dark w-100 fs-3" type="submit">CONFIRMAR ENTRADA</button>
                              </form>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6 pb-3">
                    <div className="card shadow-sm">
                      <div className="card-header">
                        <h5 className="card-title">Visualização da Câmera <strong>Saída</strong> em Tempo Real</h5>
                      </div>
                      <div className="card-body d-flex justify-content-center align-items-center">
                        <div className="container-fluid">
                          <div className="row">
                            <div className="col-md-12">
                              {yoloAtivoSaida && <YoloViewerTraseiro onPlacaDetectadaTraseira={handlePlacaDetectadaSaida} />}
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-12 d-flex justify-content-center">
                              <form onSubmit={handleSubmitSaida}>
                                <div className="plate-field">
                                  <input autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck="false" type="text" name="placa-saida" value={placaSaida} id="plate-input" maxLength="7" placeholder="PLACA" onChange={e => setPlacaSaida(e.target.value)} />
                                </div>
                                <button className="btn btn-outline-dark w-100 fs-3" type="submit">CONFIRMAR SAÍDA</button>
                              </form>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>


            </div>
          </div>
        </div>
      </div>
    </main >
  );
}