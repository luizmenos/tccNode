import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthProvider";

function YoloViewer({ onPlacaDetectada, shouldSubmit }) {
    const [imgData, setImgData] = useState("");
    const { tokenEntrada, loading } = useAuth();

    const leituras = useRef([]);

    const blobsMap = {};

    useEffect(() => {
        let mounted = true;
        if (loading || !tokenEntrada) return;

        const ws = new WebSocket("ws://localhost:8000/ws/yolo");
        ws.binaryType = "arraybuffer";

        ws.onopen = (event) => {
            console.log("Conexão aberta, enviando token para autenticação...");
            ws.send(JSON.stringify({
                type: 'auth',
                token: tokenEntrada
            }));
        };
        ws.onmessage = (event) => {
            if (!mounted) return;
            try {
                const data = JSON.parse(event.data);

                if (data.img) {
                    setImgData("data:image/jpeg;base64," + data.img);

                    console.log("Placa Detectada: ", data.placa, "Confiança: ", data.confianca, "Tipo: ", data.tipo_veiculo)
                    if (data.placa && data.tipo_veiculo) {

                        leituras.current.push(data);
                        if (leituras.current.length > 20) leituras.current.shift();

                        if (data.confianca >= 0.95) {
                            const filename = `placa_${data.placa}_${data.tipo_veiculo}_${data.confianca}_${Date.now()}.png`;

                            fetch("http://localhost:3000/api/plate/image", {
                                method: "POST",
                                credentials: 'include',
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ filename, imageBase64: data.img })
                            });

                            onPlacaDetectada(data.placa, data.tipo_veiculo);
                            // shouldSubmit(true); // FAZIA ENVIO AUTOMÁTICO DO FORMULÁRIO
                            ws.close();

                        } else if (leituras.current.length === 20) {
                            const melhor = leituras.current.reduce((max, l) =>
                                l.confianca > max.confianca ? l : max
                            );

                            const melhorFilename = `placa_${melhor.placa}_${melhor.tipo_veiculo}_${melhor.confianca}_${Date.now()}.png`;

                            fetch("http://localhost:3000/api/plate/image", {
                                method: "POST",
                                credentials: 'include',
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ filename: melhorFilename, imageBase64: melhor.img })
                            });

                            onPlacaDetectada(melhor.placa, melhor.tipo_veiculo);
                            // shouldSubmit(true); // FAZIA ENVIO AUTOMÁTICO DO FORMULÁRIO
                            ws.close();
                        }
                    }
                }
            } catch (err) {
                console.error("Erro ao processar:", err);
            }
        };



        ws.onclose = (event) => {
            console.log("Conexão fechada. Motivo:", event.reason);
        };


        return () => {
            mounted = false;
            if (ws.readyState === WebSocket.OPEN) {
                ws.close();
            }
            leituras.current = [];
        };


    }, [loading, tokenEntrada]);

    if (loading) return <p>Verificando permissões...</p>;
    if (!tokenEntrada) return <p>Você não tem permissão para acessar este recurso.</p>;

    return (
        <>
            {imgData != '' && (
                < img src={imgData} alt="Detecção" className="img-fluid" id="deteccaoPlaca" />
            )}
        </>
    );
}

export default YoloViewer;