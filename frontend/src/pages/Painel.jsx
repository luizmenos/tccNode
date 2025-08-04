import Menu from "../components/Menu"
import YoloViewer from "../components/YoloViewer"
import "../assets/js/bootstrap.esm.min.js"
import { useState } from "react";

export default function Painel() {
  const [placa, setPlaca] = useState('');

  const [yoloAtivo, setYoloAtivo] = useState(true);

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Placa enviada:", placa);
    setYoloAtivo(true);
    setPlaca("");
  };

  const handlePlacaDetectada = (placaDetectada) => {
    setPlaca(placaDetectada);
    setYoloAtivo(false);
  };

  return (
    <main className="bg-light-subtle">
      <Menu />
      <div className="content w-100 m-2 rounded">
        <div className="container-fluid">
          <div className="row">
            <div className="col-md-12">
              <h3 className="text-center py-5">Lançamento de Entradas</h3>
            </div>
          </div>
          <div className="row">
            <div className="col-md-12">
              {yoloAtivo && <YoloViewer onPlacaDetectada={handlePlacaDetectada} />}
            </div>
          </div>
          <div className="row">
            <div className="col-md-12 d-flex justify-content-center">
              <div className="plate-field">
                <form onSubmit={handleSubmit}>
                  <input type="text" name="placa" value={placa} id="plate-input" maxLength="7" placeholder="PLACA" />
                  <button type="submit">Enviar</button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}