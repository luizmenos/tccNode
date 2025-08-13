import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthProvider";

function YoloViewerTraseiro({ onPlacaDetectadaTraseira }) {
    const [imgData, setImgData] = useState("");
    const { tokenSaida, loading } = useAuth();

    useEffect(() => {

        if (loading || !tokenSaida) return;

        const wsSaida = new WebSocket("ws://localhost:8000/ws/yoloTraseiro");

        wsSaida.onopen = (event) => {
            console.log("Conexão aberta, enviando token para autenticação...");
            wsSaida.send(JSON.stringify({
                type: 'auth',
                token: tokenSaida
            }));
        };

        wsSaida.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                if (data.img) {
                    setImgData("data:image/jpeg;base64," + data.img);
                    console.log("Placa detectada:", data.placa, "Confiança:", data.confianca);
                    if (data.placa != null && data.confianca >= 0.9) {
                        onPlacaDetectadaTraseira(data.placa);
                        wsSaida.close();
                    }
                }
            } catch (error) {
                console.error("Erro ao processar dados do WebSocket:", error);
            }
        };

        return () => {
            wsSaida.close();
        };
    }, [onPlacaDetectadaTraseira]);



    return (
        <>
            {imgData != '' && (
                < img src={imgData} alt="Detecção" className="img-fluid" />
            )}
        </>
    );
}

export default YoloViewerTraseiro;