import React, { useEffect, useRef, useImperativeHandle, forwardRef } from "react";
import { useAuth } from "../context/AuthProvider";

const CameraPlaca = forwardRef(({ dispararCapturaProp }, ref) => {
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

    useImperativeHandle(ref, () => ({
        captureImage: () => {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            if (!video || !canvas) {
                console.warn("Vídeo ou canvas não disponível para captura.");
                return null;
            }

            const ctx = canvas.getContext("2d");
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

            const dataUrl = canvas.toDataURL("image/png");
            return dataUrl;
        }
    }));

    return (
        <div>
            <video ref={videoRef} autoPlay playsInline style={{ width: "300px" }} />
            <canvas ref={canvasRef} style={{ display: "none" }} />
        </div>
    );
});

export default CameraPlaca;