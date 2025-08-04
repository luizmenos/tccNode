import React, { useEffect, useRef, useState } from "react";

function YoloViewer({ onPlacaDetectada }) {
    const [imgData, setImgData] = useState("");


    useEffect(() => {
        const ws = new WebSocket("ws://localhost:8000/ws/yolo?token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c3VhcmlvX3Rlc3RlIiwiZXhwIjoxNzg0MjExMzczfQ.sxsO14W3PYZfVyGRd_MCq_uZLpwPUFzU9uftK8wzAQk");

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

        return () => {
            ws.close();
        };
    }, [onPlacaDetectada]);



    return (
        <div>
            <h2>Detecção em tempo real com YOLO</h2>
            <img src={imgData} alt="Detecção" style={{ width: "640px" }} />
        </div>
    );
}

export default YoloViewer;