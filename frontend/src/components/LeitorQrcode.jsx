import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthProvider";

function LeitorQrcode({ onQrcodeDetectado, shouldSubmit }) {
    const [imgData, setImgData] = useState("");
    const { tokenSaida, loading } = useAuth();

    const [feedbackLeitura, setFeedbackLeitura] = useState(false);

    const ultimoCodigoRef = useRef(null);
    const ultimoTempoRef = useRef(0);
    const TEMPO_COOLDOWN = 3000; 
    const callbacksRef = useRef({ onQrcodeDetectado, shouldSubmit });

    useEffect(() => {
        callbacksRef.current = { onQrcodeDetectado, shouldSubmit };
    }, [onQrcodeDetectado, shouldSubmit]);

    useEffect(() => {
        if (loading || !tokenSaida) return;

        setImgData("");
        ultimoCodigoRef.current = null;

        const wsQRcode = new WebSocket("ws://localhost:8000/ws/qrcode");

        wsQRcode.onopen = () => {
            console.log("Conexão Contínua QR aberta.");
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

                    if (data.qrcode && data.qrcode !== '') {
                        const agora = Date.now();
                        

                        if (
                            data.qrcode === ultimoCodigoRef.current && 
                            (agora - ultimoTempoRef.current) < TEMPO_COOLDOWN
                        ) {
                            return; 
                        }

                        console.log("Novo QR Code validado:", data.qrcode);

                        ultimoCodigoRef.current = data.qrcode;
                        ultimoTempoRef.current = agora;

                        setFeedbackLeitura(true);
                        setTimeout(() => setFeedbackLeitura(false), 500);

                        if (callbacksRef.current.onQrcodeDetectado) {
                            callbacksRef.current.onQrcodeDetectado(data.qrcode);
                        }
                        
                        if (callbacksRef.current.shouldSubmit) {
                            callbacksRef.current.shouldSubmit(true);
                        }
                        
                    }
                }
            } catch (error) {
                console.error("Erro WebSocket:", error);
            }
        };

        return () => {
            if (wsQRcode.readyState === WebSocket.OPEN) {
                wsQRcode.close();
            }
        };

    }, [loading, tokenSaida]);


    if (loading) return <p>Verificando permissões...</p>;
    if (!tokenSaida) return <p>Você não tem permissão para acessar este recurso.</p>;

    return (
        <div className="d-flex flex-column justify-content-center align-items-center" style={{ minHeight: '250px' }}>
            {imgData ? (
                <div style={{ position: 'relative', display: 'inline-block' }}>
                    <img 
                        src={imgData} 
                        alt="Leitura QR" 
                        className="img-fluid" 
                        style={{ 
                            maxHeight: '250px',
                            
                            border: feedbackLeitura ? '5px solid #28a745' : 'none',
                            transition: 'border 0.1s ease-in-out'
                        }} 
                    />
                    {feedbackLeitura && (
                        <div className="position-absolute top-50 start-50 translate-middle bg-success text-white px-3 py-1 rounded">
                            LIDO!
                        </div>
                    )}
                </div>
            ) : (
                <p className="text-muted">Iniciando câmera...</p>
            )}
            <p className="small text-muted mt-2">Aponte o código para a câmera</p>
        </div>
    );
}

export default LeitorQrcode;