import React, { useEffect, useRef, useState } from "react";

function YoloViewer() {
    const [imgData, setImgData] = useState("");

    useEffect(() => {
        const ws = new WebSocket("ws://localhost:8000/ws/yolo");

        ws.onmessage = (event) => {
            setImgData("data:image/jpeg;base64," + event.data);
        };

        return () => {
            ws.close();
        };
    }, []);

    return (
        <div>
            <h2>Detecção em tempo real com YOLO</h2>
            <img src={imgData} alt="Detecção" style={{ width: "640px" }} />
        </div>
    );
}

export default YoloViewer;