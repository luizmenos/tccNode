import Swal from "sweetalert2";
import Menu from "../components/Menu"
import YoloViewer from "../components/YoloViewer"
import YoloViewerTraseiro from "../components/YoloViewerTraseiro";
import { useState, useRef, useEffect } from "react";
import html2canvas from "html2canvas";
import LeitorQrcode from "../components/LeitorQrcode";
import CameraPlaca from "../components/CameraPlaca";
import EntradasRecentes from "../components/EntradasRecentes";
import QRCode from "react-qr-code";
import { createRoot } from "react-dom/client";


export default function Painel() {
  const [placa, setPlaca] = useState('');
  // const [placaSaida, setPlacaSaida] = useState('');

  const [countdown, setCountdown] = useState(null);
  const timerRef = useRef(null);

  const [tipoVeiculo, setTipoVeiculo] = useState('');

  const [yoloKey, setYoloKey] = useState(0);
  const [yoloAtivo, setYoloAtivo] = useState(true);
  // const [yoloAtivoSaida, setYoloAtivoSaida] = useState(true);

  const [qrcode, setQrCode] = useState('');

  const [capturarPlaca, setCapturarPlaca] = useState(false);
  const [placaCapturada, setPlacaCapturada] = useState('');
  const cameraPlacaRef = useRef(null);

  const [autoSubmit, setAutoSubmit] = useState(false);
  const [autoSubmitSaida, setAutoSubmitSaida] = useState(false);

  const formSaidaRef = useRef(null);

  const [tableData, setTableData] = useState([]);

  const formEntradaRef = useRef(null);


  useEffect(() => {
    if (autoSubmit && formEntradaRef.current) {
      formEntradaRef.current.requestSubmit();
      setAutoSubmit(false);
    }
  }, [autoSubmit]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);


  useEffect(() => {
    if (autoSubmitSaida && formSaidaRef.current) {
      formSaidaRef.current.requestSubmit();
      setAutoSubmitSaida(false);
    }
  }, [autoSubmitSaida]);


  function validarPlaca(placa) {
    const regex = /^[A-Za-z]{3}[0-9]{4}$|^[A-Za-z]{3}[0-9][A-Za-z][0-9]{2}$/;

    return regex.test(placa);
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validarPlaca(placa)) {
      return false;
    }

    const veiculoTipo = !tipoVeiculo || tipoVeiculo === ''
      ? 'Carro'
      : tipoVeiculo;


    const response = await fetch('http://localhost:3000/api/plate/', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ placa: placa, tipoVeiculo: veiculoTipo }) })

    const data = await response.json();

    if (!response.ok) {
      Swal.fire('', data.message, 'warning');
      throw new Error(data.message || 'Ocorreu um erro desconhecido');
    }

    let qrRoot = null;

    Swal.fire({
      title: '🎟️ Ticket Estacionamento',
      html: `
      <div style="text-align: left; font-size: 15px;" id="ticket">
        <p><b>Placa:</b> ${placa}</p>
        <p><b>Tipo:</b> ${veiculoTipo}</p>
        <p><b>Entrada:</b> ${data.horario}</p>
        <div style="text-align: center; margin: 15px 0;">
       
          <div style="display:flex; justify-content:center;" class="my-2" id="qrcode"></div>
          <p style="font-size: 12px; color: gray;">Identificador: ${data.uuid}</p>
        </div>
        <hr>
        <p style="font-size: 14px; color: #555;">
          ⏱️ 15 min de tolerância<br>
          💰 Valor estimado a cada 4 horas: R$ ${(veiculoTipo == 'Carro' ? '10,00' : '5,00')}<br>
          📌 O pagamento deverá ser realizado na saída
        </p>
      </div>
    `,
      confirmButtonText: 'OK',
      width: 400,
      customClass: {
        popup: 'rounded-xl shadow-lg'
      },
      didOpen: () => {
        const popup = Swal.getPopup();
        const ticket = popup.querySelector("#ticket");


        const qr = ticket.querySelector("#qrcode");

        if (qr) {
          qrRoot = createRoot(qr);
          qrRoot.render(<QRCode value={data.uuid} size={128} />);
        }
        setTimeout(() => {
          html2canvas(ticket, { useCORS: true }).then(canvas => {
            const link = document.createElement("a");
            link.download = `${data.uuid}.png`;
            link.href = canvas.toDataURL();
            link.click();
          });
        }, 500);

      },
      willClose: () => {
        if (qrRoot) {
          qrRoot.unmount();
          qrRoot = null;
        }
      }
    });


    // console.log("Placa enviada:", placa);
    setYoloAtivo(false);
    setTimeout(() => {
      setYoloKey(prev => prev + 1); // muda a key pra poder despausar a camera
      setYoloAtivo(true);
    }, 0);
    setPlaca("");
    setTipoVeiculo("");
    fetchData();
    setAutoSubmit(false);
    setCountdown(null);
  };


  const handleSubmitSaida = async (e) => {
    e?.preventDefault();

    const response = await fetch('http://localhost:3000/api/plate/exit', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ /*placa: placaSaida */ identificadorPlaca: qrcode }) })

    const data = await response.json();

    if (!response.ok) {
      Swal.fire('', data.message || 'Ocorreu um erro desconhecido', 'warning');
      throw new Error(data.message || 'Ocorreu um erro desconhecido');
    }

    const valor = data.valor;

    const idSaida = data.insertedId;

    const placa = data.placa;

    const creditsResponse = await fetch(`http://localhost:3000/api/client/${qrcode}/credits`, { credentials: 'include' });

    const dataCredits = await creditsResponse.json();

    const creditos = dataCredits.creditos || 0;

    const cpfCliente = dataCredits.cpf;
    const idCliente = dataCredits.id;

    let resultSaida;

    let imgBase64 = null;
    if (cameraPlacaRef.current) {
      imgBase64 = cameraPlacaRef.current.captureImage();
    }


    if (valor == 0) {
      await fetch(`http://localhost:3000/api/plate/updateExit/${idSaida}`, {
        method: "PUT",
        credentials: 'include',
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          metodoPagamento: 'Grátis',
          valorPago: '0'
        })
      });

      Swal.fire('Saída de Veículo', 'Dentro do Período de Tolerância (15 min), abrir cancela...', 'success');

      if (imgBase64) {
        const filename = `placa_${placa}_${Date.now()}.png`;
        await fetch("http://localhost:3000/api/plate/imageExit", {
          method: "POST",
          credentials: 'include',
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            filename,
            imageBase64: imgBase64
          })
        });
      }

      setQrCode("");
      return;
    }

    if (creditos == 0) {
      resultSaida = await Swal.fire({
        title: 'Saída de Veículo',
        html: `
    <p>Placa: <b>${placa}</b></p>
    <p>Valor: <b>R$ ${(valor / 100).toFixed(2)}</b></p>
    <select id="metodoPagamento" class="swal2-select">
      <option value="" hidden>Selecione</option>
      <option value="dinheiro">Dinheiro</option>
      <option value="cartao">Cartão</option>
      <option value="pix">PIX</option>
    </select>
    <div id="dinheiroDiv" style="margin-top:10px; display:none;">
      <input type="number" id="valorPago" class="swal2-input" placeholder="Valor pago (R$)" step="0.01" min="${(valor / 100).toFixed(2)}">
      <p id="troco"></p>
    </div>
  `,
        allowOutsideClick: false,
        allowEscapeKey: false,
        didOpen: () => {
          const metodoPagamento = Swal.getPopup().querySelector('#metodoPagamento');
          const dinheiroDiv = Swal.getPopup().querySelector('#dinheiroDiv');
          const valorPagoInput = Swal.getPopup().querySelector('#valorPago');
          const trocoEl = Swal.getPopup().querySelector('#troco');

          metodoPagamento.addEventListener('change', (e) => {
            dinheiroDiv.style.display = e.target.value === 'dinheiro' ? 'block' : 'none';
          });

          valorPagoInput?.addEventListener('input', (e) => {
            const pago = Math.round(parseFloat(e.target.value) * 100);
            if (!isNaN(pago) && pago >= valor) {
              const troco = (pago - valor) / 100;
              trocoEl.textContent = `Troco: R$ ${troco.toFixed(2)}`;
            } else {
              trocoEl.textContent = '';
            }
          });
        },
        preConfirm: () => {
          const metodo = Swal.getPopup().querySelector('#metodoPagamento').value;

          if (metodo === '') {
            Swal.showValidationMessage('Método de pagamento inválido');
            return false;
          }

          if (metodo === 'dinheiro') {
            const pago = Math.round(parseFloat(Swal.getPopup().querySelector('#valorPago').value) * 100);
            if (isNaN(pago) || pago < valor) {
              Swal.showValidationMessage('Valor pago insuficiente');
              return false;
            }
            return { metodo, pago, troco: pago - valor };
          }
          return { metodo, pago: valor, troco: 0 };
        }
      });
    } else {
      resultSaida = await Swal.fire({
        title: 'Saída de Veículo',
        html: `
    <p>Placa: <b>${placa}</b></p>
    <p>Valor: <b>R$ ${(valor / 100).toFixed(2)}</b></p>
    <p>Créditos disponíveis: <b>R$ ${(creditos / 100).toFixed(2)}</b></p>
    <select id="metodoPagamento2" class="swal2-select">
      <option value="" hidden>Selecione</option>
      <option value="creditos">Créditos</option>
      <option value="dinheiro">Dinheiro</option>
      <option value="cartao">Cartão</option>
      <option value="pix">PIX</option>
    </select>
    <div id="dinheiroDiv2" style="margin-top:10px; display:none;">
      <input type="number" id="valorPago2" class="swal2-input" placeholder="Valor pago (R$)" step="0.01" min="${((valor - creditos) > 0 ? (valor - creditos) / 100 : 0).toFixed(2)}">
      <p id="troco2"></p>
    </div>
  `,
        allowOutsideClick: false,
        allowEscapeKey: false,
        didOpen: () => {
          const metodoPagamento = Swal.getPopup().querySelector('#metodoPagamento2');
          const dinheiroDiv = Swal.getPopup().querySelector('#dinheiroDiv2');
          const valorPagoInput = Swal.getPopup().querySelector('#valorPago2');
          const trocoEl = Swal.getPopup().querySelector('#troco2');

          metodoPagamento.addEventListener('change', (e) => {
            dinheiroDiv.style.display = e.target.value === 'dinheiro' ? 'block' : 'none';
          });

          valorPagoInput?.addEventListener('input', (e) => {
            const pago = Math.round(parseFloat(e.target.value) * 100);
            const restante = Math.max(0, valor - creditos);
            if (!isNaN(pago) && pago >= restante) {
              const troco = (pago - restante) / 100;
              trocoEl.textContent = `Troco: R$ ${troco.toFixed(2)}`;
            } else {
              trocoEl.textContent = '';
            }
          });
        },
        preConfirm: async () => {
          const metodo = Swal.getPopup().querySelector('#metodoPagamento2').value;

          if (metodo === '') {
            Swal.showValidationMessage('Método de pagamento inválido');
            return false;
          }

          if (metodo === 'creditos') {
            if (creditos >= valor) {

              fetch(`http://localhost:3000/api/client/reduceCredits/${cpfCliente}`, {
                method: 'PUT',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ credits: valor })
              });

              fetch(`http://localhost:3000/api/transaction/`, {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ idCliente: idCliente, valor: valor, tipo: 'd' })
              });

              return { metodo: 'creditos', pago: valor, troco: 0, creditosUsados: valor };
            } else {
              fetch(`http://localhost:3000/api/client/reduceCredits/${cpfCliente}`, {
                method: 'PUT',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ credits: creditos })
              });

              fetch(`http://localhost:3000/api/transaction/`, {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ idCliente: idCliente, valor: creditos, tipo: 'd' })
              });

              const restante = valor - creditos

              const resultOutro = await Swal.fire({
                title: 'Pagamento do restante',
                html: `
        <p>Faltam: <b>R$ ${(restante / 100).toFixed(2)}</b></p>
        <select id="metodoOutro" class="swal2-select">
          <option value="" hidden>Selecione</option>
          <option value="dinheiro">Dinheiro</option>
          <option value="cartao">Cartão</option>
          <option value="pix">PIX</option>
        </select>
        <div id="dinheiroOutroDiv" style="margin-top:10px; display:none;">
          <input type="number" id="valorPagoOutro" class="swal2-input" 
            placeholder="Valor pago (R$)" step="0.01" min="${(restante / 100).toFixed(2)}">
          <p id="trocoOutro"></p>
        </div>
      `,
                allowOutsideClick: false,
                allowEscapeKey: false,
                didOpen: () => {
                  const metodoOutro = Swal.getPopup().querySelector('#metodoOutro');
                  const divOutro = Swal.getPopup().querySelector('#dinheiroOutroDiv');
                  const valorPagoInput = Swal.getPopup().querySelector('#valorPagoOutro');
                  const trocoEl = Swal.getPopup().querySelector('#trocoOutro');

                  metodoOutro.addEventListener('change', (e) => {
                    divOutro.style.display = e.target.value === 'dinheiro' ? 'block' : 'none';
                  });

                  valorPagoInput?.addEventListener('input', (e) => {
                    const pago = Math.round(parseFloat(e.target.value) * 100);
                    if (!isNaN(pago) && pago >= restante) {
                      const troco = (pago - restante) / 100;
                      trocoEl.textContent = `Troco: R$ ${troco.toFixed(2)}`;
                    } else {
                      trocoEl.textContent = '';
                    }
                  });
                },

                preConfirm: () => {
                  const metodo = Swal.getPopup().querySelector('#metodoOutro').value;

                  if (metodo === '') {
                    Swal.showValidationMessage('Método de pagamento inválido');
                    return false;
                  }

                  if (metodo === 'dinheiro') {
                    const pago = Math.round(parseFloat(Swal.getPopup().querySelector('#valorPagoOutro').value) * 100);
                    if (isNaN(pago) || pago < restante) {
                      Swal.showValidationMessage('Valor pago insuficiente');
                      return false;
                    }
                    return { metodo, pago, troco: pago - restante, creditosUsados: null, restante: null, image: imgBase64 };
                  }
                  return { metodo, pago: restante, troco: 0, creditosUsados: null, restante: null, image: imgBase64 };
                }
              });

              if (!resultOutro.isConfirmed) return false;

              return {
                metodo: `creditos+${resultOutro.value.metodo}`,
                pago: valor,
                troco: resultOutro.value.troco,
                creditosUsados: creditos,
                restante,
                image: imgBase64
              };
            }

          }

          if (metodo === 'dinheiro') {
            const pago = Math.round(parseFloat(Swal.getPopup().querySelector('#valorPago2').value) * 100);
            const restante = Math.max(0, valor - creditos);
            if (isNaN(pago) || pago < restante) {
              Swal.showValidationMessage('Valor pago insuficiente');
              return false;
            }
            return { metodo, pago, troco: pago - restante, creditosUsados: creditos, restante: null, image: imgBase64 };
          }

          // cartão/pix
          return { metodo, pago: valor, troco: null, creditosUsados: null, restante: null, image: imgBase64 };
        }
      });
    }

    if (resultSaida.isConfirmed) {
      const { metodo, pago, troco, creditosUsados, restante, image } = resultSaida.value;

      await fetch(`http://localhost:3000/api/plate/updateExit/${idSaida}`, {
        method: "PUT",
        credentials: 'include',
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          metodoPagamento: metodo,
          valorPago: pago
        })
      });

      const imgEnviar = imgBase64 || image;

      if (imgEnviar) {
        const filename = `placa_${placa}_${Date.now()}.png`;
        await fetch("http://localhost:3000/api/plate/imageExit", {
          method: "POST",
          credentials: 'include',
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            filename,
            imageBase64: imgEnviar
          })
        });
      }

      Swal.fire('', 'Saída Registrada', 'success');
    }

    // setYoloAtivoSaida(true);
    setQrCode("");
    // setPlacaSaida("");
  };

  const handlePlacaDetectada = (placaDetectada) => {
    setPlaca(placaDetectada);
    setCountdown(15);
    timerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev === 1) {
          clearInterval(timerRef.current);
          setAutoSubmit(true);
        }
        return prev - 1;
      });
    }, 1000);
    // setYoloAtivo(false);
  };

  const handleQrcodeDetectado = (qrcodeDetectado) => {
    setCapturarPlaca(true);
    setQrCode(qrcodeDetectado);
  };

  // const handlePlacaDetectadaSaida = (placaDetectada) => {
  //   setPlacaSaida(placaDetectada);
  //   setYoloAtivoSaida(false);
  // };


  async function fetchData() {
    const url = "http://localhost:3000/api/plate/getEntries";

    const res = await fetch(
      `${url}`,
      { credentials: "include" }
    );

    const data = await res.json();


    const tableRows = data.entryRow.map((entry) => ({
      ...entry,
    }));

    setTableData(tableRows);
  }

  useEffect(() => {
    fetchData();
  }, []);

  const handleChangePlaca = (valor) => {
    setPlaca(valor);
    setAutoSubmit(false);
    setCountdown(null);

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  return (
    <main className="bg-light-subtle">
      <Menu />
      <div className="content w-100 m-2 rounded">
        <div className="container-fluid pt-3">
          <div className="card">
            <div className="card-header">
              <h5 className="card-title">Painel Principal </h5>
            </div>
            <div className="card-body">
              <div className="container-fluid">
                <div className="row">
                  <div className="col-md-6 pb-3">
                    <div className="card shadow-sm">
                      <div className="card-header">
                        <h5 className="card-title">Câmera <strong>Entrada</strong></h5>
                      </div>
                      <div className="card-body d-flex justify-content-center align-items-center">
                        <div className="container-fluid">
                          <div className="row">
                            <div className="col-md-12">
                              {yoloAtivo && <YoloViewer
                                key={yoloKey}
                                onPlacaDetectada={(placa, tipo) => {
                                  handlePlacaDetectada(placa);
                                  setTipoVeiculo(tipo);
                                }}
                                shouldSubmit={setAutoSubmit}

                              />
                              }
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-12 d-flex justify-content-center">
                              <form onSubmit={handleSubmit} ref={formEntradaRef}>
                                <div className="plate-field">
                                  <input autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck="false" type="text" name="placa" value={placa} id="plate-input" maxLength="7" placeholder="PLACA" onChange={e => handleChangePlaca(e.target.value)} />
                                </div>
                                <button
                                  className="btn btn-dark w-100 fs-3 position-relative overflow-hidden"
                                  id="btnEntrada"
                                  type="submit"
                                >
                                  {countdown && (
                                    <span
                                      className="position-absolute top-0 start-0 h-100 bg-secondary"
                                      style={{
                                        width: `${(countdown / 15) * 100}%`,
                                        opacity: 0.4,
                                        transition: "width 1s linear",
                                      }}
                                    />
                                  )}
                                  <span className="position-relative">
                                    {countdown
                                      ? `CONFIRMAR ENTRADA (${countdown})`
                                      : "CONFIRMAR ENTRADA"}
                                  </span>
                                </button>

                              </form>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6 pb-3">
                    <div className="card shadow-sm mb-3">
                      <div className="card-header">
                        <h5 className="card-title">Leitor QRcode</h5>
                      </div>
                      <div className="card-body d-flex justify-content-center align-items-center">
                        <div className="container-fluid">
                          <div className="row">
                            <div className="col-md-12 text-center">
                              {/* <LeitorQrcode onQrcodeDetectado={handleQrcodeDetectado} shouldSubmit={setAutoSubmitSaida} /> */}
                            </div>
                          </div>
                          <div className="row mt-3">
                            <div className="col-md-12 d-flex justify-content-center">
                              <form onSubmit={handleSubmitSaida} ref={formSaidaRef}>
                                <input
                                  autoComplete="off"
                                  autoCorrect="off"
                                  autoCapitalize="off"
                                  spellCheck="false"
                                  type="text"
                                  name="qr-code"
                                  value={qrcode}
                                  id="qr-code"
                                  className="form-control mb-3"
                                  onChange={(e) => setQrCode(e.target.value.trim())}
                                />
                                {/* <button
                                  className="btn btn-outline-dark w-100 fs-3"
                                  type="submit"
                                >
                                  CONFIRMAR SAÍDA
                                </button> */}
                              </form>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="card shadow-sm">
                      <div className="card-header">
                        <h5 className="card-title">Câmera Placa</h5>
                      </div>
                      <div className="card-body d-flex justify-content-center">
                        <CameraPlaca
                          ref={cameraPlacaRef}
                        />

                      </div>
                    </div>
                  </div>
                  {/*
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
                  */ }
                </div>
                <div className="row mt-3">
                  <div className="col-md-12">
                    <EntradasRecentes tableData={tableData} />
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