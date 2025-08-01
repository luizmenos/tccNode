import Menu from "../components/menu"
import YoloViewer from "../components/YoloViewer"
import "../assets/js/bootstrap.esm.min.js"

export default function Painel() {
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
              <YoloViewer />
            </div>
          </div>
          <div className="row">
            <div className="col-md-12 d-flex justify-content-center">
              <div className="plate-field">
                <input type="text" name="plate" id="plate-input" maxLength="7" placeholder="PLACA" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}