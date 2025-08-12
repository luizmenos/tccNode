import React, { useEffect, useRef, useState } from "react";

function YoloViewer({ onPlacaDetectada }) {
    const [imgData, setImgData] = useState("");


    useEffect(() => {
        const ws = new WebSocket("wss://localhost:8000/ws/yolo");

        ws.onopen = (event) => {
            console.log("Conexão aberta, enviando token para autenticação...");
            ws.send(JSON.stringify({
                type: 'auth',
                token: tokenEntrada
            }));
        };

        ws.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                if (data.img) {
                    setImgData("data:image/jpeg;base64," + data.img);
                    console.log("Placa detectada:", data.placa, "Confiança:", data.confianca);
                    if (data.placa != null && data.confianca >= 0.9) {
                        onPlacaDetectada(data.placa);
                        ws.close();
                    }
                }
            } catch (error) {
                console.error("Erro ao processar dados do WebSocket:", error);
            }
        };


        ws.onclose = (event) => {
            console.log("Conexão fechada. Motivo:", event.reason);
        };


        return () => {
            ws.close();
        };


    }, [onPlacaDetectada]);



    return (
        <>
            {imgData != '' && (
                < img src={imgData} alt="Detecção" className="img-fluid" />
            )}
        </>
    );
}

export default YoloViewer;