from fastapi import FastAPI, WebSocket, HTTPException
import cv2
import numpy as np
import urllib.request
import asyncio
import base64
import re
import os
from ultralytics import YOLO
from paddleocr import PaddleOCR
from jose import jwt, JWTError

os.environ['KMP_DUPLICATE_LIB_OK'] = 'True'

app = FastAPI()
ocr = PaddleOCR(use_angle_cls=True, lang='en')
modelo_yolo = YOLO('models/plate_detector_v2.pt') 
webcam_yolo = YOLO('yolov8n.pt')  
url = 'http://192.168.35.7:8080/shot.jpg'


padrao_placa = re.compile(r"^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$")

SECRET_KEY = "cea087b3f18016b43e0121741941f16f3e4cdc6c630464871a1b368a61410ab0"
ALGORITHM = "HS256"


def verificar_token_ws(token: str):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        usuario = payload.get("sub")
        if usuario != 'usuario_entrada':
            raise Exception("Usuário inválido")
    except JWTError:
        raise Exception("Token inválido")
    
def verificar_token_ws_traseiro(token: str):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        usuario = payload.get("sub")
        if usuario != 'usuario_saida':
            raise Exception("Usuário inválido")
    except JWTError:
        raise Exception("Token inválido")

def extrair_placa_ocr(imagem):
    melhor_texto = ''
    maior_conf = 0

    resultados = ocr.ocr(imagem)
    if resultados:
        for linha in resultados:
            if linha:
                for caixa in linha:
                    pontos, (texto, conf) = caixa
                    texto_limpo = texto.upper().replace(" ", "").replace("-", "").strip()
                    if padrao_placa.fullmatch(texto_limpo) and conf > maior_conf:
                        melhor_texto = texto_limpo
                        maior_conf = conf
    return melhor_texto, maior_conf

@app.websocket("/ws/yolo")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()

    try:
        token = websocket.query_params.get("token")
        if not token:
            raise Exception("Token não fornecido")
        verificar_token_ws(token)

        while True:
            img_resp = urllib.request.urlopen(url)
            img_np = np.array(bytearray(img_resp.read()), dtype=np.uint8)
            frame = cv2.imdecode(img_np, -1)
            frame = cv2.resize(frame, (640, 480))

            resultados_yolo = modelo_yolo(frame)
            caixas = resultados_yolo[0].boxes.xyxy.cpu().numpy()

            melhor_texto, maior_conf = '', 0
            fallback_usado = False

            for caixa in caixas:
                x1, y1, x2, y2 = map(int, caixa)
                roi = frame[y1:y2, x1:x2]
                texto_roi, conf_roi = extrair_placa_ocr(roi)
                if texto_roi and conf_roi > maior_conf:
                    melhor_texto = texto_roi
                    maior_conf = conf_roi

            annotated = resultados_yolo[0].plot()
            _, buffer = cv2.imencode('.jpg', annotated)
            jpg_base64 = base64.b64encode(buffer).decode('utf-8')

            await websocket.send_json({
                'img': jpg_base64,
                'placa': melhor_texto if melhor_texto else None,
                'confianca': round(maior_conf, 2) if melhor_texto else None,
                'fallback_usado': fallback_usado
            })

            await asyncio.sleep(0.3)  
    except Exception as e:
        print(f"Erro no WebSocket: {e}")
        await websocket.send_json({'erro': str(e)})
        await websocket.close()

@app.websocket("/ws/yoloTraseiro")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    cap = None

    try:
        token = websocket.query_params.get("token")
        if not token:
            raise Exception("Token não fornecido")
        verificar_token_ws_traseiro(token)

        cap =  cv2.VideoCapture(0)
        if not cap.isOpened():
            raise Exception("Não foi possível acessar a webcam")
       
        while True:
            ret, frame = cap.read()
            if not ret:
                raise Exception("Erro ao capturar frame da webcam")
            resultados_yolo = modelo_yolo(frame)
            caixas = resultados_yolo[0].boxes.xyxy.cpu().numpy()

            melhor_texto, maior_conf = '', 0
            fallback_usado = False

            for caixa in caixas:
                x1, y1, x2, y2 = map(int, caixa)
                roi = frame[y1:y2, x1:x2]
                texto_roi, conf_roi = extrair_placa_ocr(roi)
                if texto_roi and conf_roi > maior_conf:
                    melhor_texto = texto_roi
                    maior_conf = conf_roi

            annotated = resultados_yolo[0].plot()
            _, buffer = cv2.imencode('.jpg', annotated)
            jpg_base64 = base64.b64encode(buffer).decode('utf-8')

            await websocket.send_json({
                'img': jpg_base64,
                'placa': melhor_texto if melhor_texto else None,
                'confianca': round(maior_conf, 2) if melhor_texto else None,
                'fallback_usado': fallback_usado
            })

            await asyncio.sleep(0.3) 
    except Exception as e:
        import traceback
        print("Erro no WebSocket:")
        traceback.print_exc()
        await websocket.send_json({'erro': str(e)})
        await websocket.close()
    finally:
        if cap:
            cap.release()