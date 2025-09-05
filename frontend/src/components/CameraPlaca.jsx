import React, { useEffect, useRef } from "react";
import { useAuth } from "../context/AuthProvider";

function CameraPlaca({ dispararCaptura, shouldSaveImage }) {
    const { tokenSaida, loading } = useAuth();

    const videoRef = useRef(null);
    const canvasRef = useRef(null);

    useEffect(() => {
        if (loading || !tokenSaida) return;

        async function initCamera() {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true });
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
            } catch (err) {
                console.error("Erro ao acessar a câmera:", err);
            }
        }
        initCamera();
    }, [loading, tokenSaida]);

    useEffect(() => {
        if (dispararCaptura) {
            handleCapture();
        }
    }, [dispararCaptura]);

    const handleCapture = () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (!video || !canvas) return;

        const ctx = canvas.getContext("2d");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        const dataUrl = canvas.toDataURL("image/png");

        shouldSaveImage(dataUrl);
    };

    return (
        <div>
            <video ref={videoRef} autoPlay playsInline style={{ width: "300px" }} />
            <canvas ref={canvasRef} style={{ display: "none" }} />
        </div>
    );
}

export default CameraPlaca;
