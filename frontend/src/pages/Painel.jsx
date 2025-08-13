import Menu from "../components/Menu"
import YoloViewer from "../components/YoloViewer"
import YoloViewerTraseiro from "../components/YoloViewerTraseiro";
import "../assets/js/bootstrap.esm.min.js"
import { useState } from "react";

export default function Painel() {
  const [placa, setPlaca] = useState('');
  const [placaSaida, setPlacaSaida] = useState('');

  const [yoloAtivo, setYoloAtivo] = useState(true);
  const [yoloAtivoSaida, setYoloAtivoSaida] = useState(true);

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Placa enviada:", placa);
    setYoloAtivo(true);
    setPlaca("");
  };

  const handleSubmitSaida = (e) => {
    e.preventDefault();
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
              <h5 className="card-title">Lançamento de Entradas</h5>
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
                              {yoloAtivo && <YoloViewer onPlacaDetectada={handlePlacaDetectada} />}
                            </div>
                          </div>
<<<<<<< HEAD
                        </div>
                        <div className="row">
                          <div className="col-md-12 d-flex justify-content-center">
                            <form onSubmit={handleSubmit}>
                              <div className="plate-field">
                                <input autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck="false" type="text" name="placa" value={placa} id="plate-input" maxLength="7" placeholder="PLACA" onChange={e => setPlaca(e.target.value)} />
                              </div>
                              <button className="btn btn-dark w-100 fs-3" type="submit">CONFIRMAR ENTRADA</button>
                            </form>
=======
                          <div className="row">
                            <div className="col-md-12 d-flex justify-content-center">
                              <form onSubmit={handleSubmit}>
                                <div className="plate-field">
                                  <input autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck="false" type="text" name="placa" value={placa} id="plate-input" maxLength="7" placeholder="PLACA" onChange={e => setPlaca(e.target.value)} />
                                </div>
                                <button className="btn btn-outline-dark w-100 fs-3" type="submit">CONFIRMAR ENTRADA</button>
                              </form>
                            </div>
>>>>>>> b1116bc7ab16afbce1b502160484dfa09431fe89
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
<<<<<<< HEAD
                        </div>
                        <div className="row">
                          <div className="col-md-12 d-flex justify-content-center">
                            <form onSubmit={handleSubmitSaida}>
                              <div className="plate-field">
                                <input autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck="false" type="text" name="placa-saida" value={placaSaida} id="plate-input" maxLength="7" placeholder="PLACA" onChange={e => setPlacaSaida(e.target.value)} />
                              </div>
                              <button className="btn btn-dark w-100 fs-3" type="submit">CONFIRMAR SAÍDA</button>
                            </form>
=======
                          <div className="row">
                            <div className="col-md-12 d-flex justify-content-center">
                              <form onSubmit={handleSubmitSaida}>
                                <div className="plate-field">
                                  <input autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck="false" type="text" name="placa-saida" value={placaSaida} id="plate-input" maxLength="7" placeholder="PLACA" onChange={e => setPlacaSaida(e.target.value)} />
                                </div>
                                <button className="btn btn-outline-dark w-100 fs-3" type="submit">CONFIRMAR SAÍDA</button>
                              </form>
                            </div>
>>>>>>> b1116bc7ab16afbce1b502160484dfa09431fe89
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