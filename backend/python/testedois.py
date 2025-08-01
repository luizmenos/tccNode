from ultralytics import YOLO
import cv2
import numpy as np
import urllib.request
import time
import base64
from fastapi import FastAPI, WebSocket
import asyncio

app = FastAPI()
model = YOLO('yolov8n.pt')  # modelo pequeno e rápido
url = 'http://192.168.33.52:8080/shot.jpg'  # sua webcam IP

@app.websocket("/ws/yolo")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            # Pega imagem da webcam
            img_resp = urllib.request.urlopen(url)
            img_np = np.array(bytearray(img_resp.read()), dtype=np.uint8)
            frame = cv2.imdecode(img_np, -1)
            frame = cv2.resize(frame, (640, 480))

            # Detecção
            results = model.predict(frame, imgsz=320, device="cpu", verbose=False)
            annotated = results[0].plot()

            # Converte pra JPEG
            _, buffer = cv2.imencode('.jpg', annotated)
            jpg_as_text = base64.b64encode(buffer).decode('utf-8')

            # Envia para o navegador
            await websocket.send_text(jpg_as_text)

            await asyncio.sleep(0.1)  # evita sobrecarga
    except Exception as e:
        print(f"Erro no WebSocket: {e}")
        await websocket.close()
