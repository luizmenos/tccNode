import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthProvider";

function LeitorQrcode({ onQrcodeDetectado, shouldSubmit }) {
    const [imgData, setImgData] = useState("");
    const { tokenSaida, loading } = useAuth();

    useEffect(() => {

        if (loading || !tokenSaida) return;

        const wsQRcode = new WebSocket("ws://localhost:8000/ws/qrcode");

        wsQRcode.onopen = (event) => {
            console.log("Conexão aberta, enviando token para autenticação QRCode...");
            wsQRcode.send(JSON.stringify({
                type: 'auth',
                token: tokenSaida
            }));
        };

        wsQRcode.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                if (data.img) {
                    setImgData("data:image/jpeg;base64," + data.img);
                    console.log("Qrcode detectado:", data.qrcode);
                    if (data.qrcode != null && data.qrcode != '') {
                        onQrcodeDetectado(data.qrcode);
                        shouldSubmit(true);
                        wsQRcode.close();
                    }
                }
            } catch (error) {
                console.error("Erro ao processar dados do WebSocket:", error);
            }
        };

        return () => {
            wsQRcode.close();
        };
    }, [loading, tokenSaida, onQrcodeDetectado, shouldSubmit]);


    if (loading) return <p>Verificando permissões...</p>;
    if (!tokenSaida) return <p>Você não tem permissão para acessar este recurso.</p>;

    return (
        <>
            {imgData != '' && (
                <img src={imgData} alt="Detecção" className="img-fluid" style={{ maxHeight: '250px' }} />
            )}
        </>
    );
}

export default LeitorQrcode;
