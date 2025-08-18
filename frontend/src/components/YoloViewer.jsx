import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthProvider";

function YoloViewer({ onPlacaDetectada }) {
    const [imgData, setImgData] = useState("");
    const { tokenEntrada, loading } = useAuth();

    useEffect(() => {

        if (loading || !tokenEntrada) return;

        const ws = new WebSocket("ws://localhost:8000/ws/yolo");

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
                    console.log("Placa detectada:", data.placa, "Confiança:", data.confianca, 'Veículo:', data.tipo_veiculo);
                    if (data.placa != null && data.confianca >= 0.9) {
                        onPlacaDetectada(data.placa, data.tipo_veiculo);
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


    }, [onPlacaDetectada, loading]);

    if (loading) return <p>Verificando permissões...</p>;
    if (!tokenEntrada) return <p>Você não tem permissão para acessar este recurso.</p>;

    return (
        <>
            {imgData != '' && (
                < img src={imgData} alt="Detecção" className="img-fluid" />
            )}
        </>
    );
}

export default YoloViewer;