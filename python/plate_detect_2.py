import threading
import time
from fastapi import FastAPI, WebSocket, HTTPException, WebSocketDisconnect, WebSocketException
import json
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
from dotenv import load_dotenv
from collections import deque
import concurrent.futures
from pygrabber.dshow_graph import FilterGraph
from contextlib import asynccontextmanager

os.environ['KMP_DUPLICATE_LIB_OK'] = 'True'

class CameraStream:
    def __init__(self, src=0, name="Camera"):
        self.src = src
        self.name = name
        self.cap = None        
        self.frame = None
        self.grabbed = False
        self.started = False
        self.read_lock = threading.Lock()
        self.reconnect_delay = 2

    def start(self):
        if self.started:
            print(f"[{self.name}] Já está rodando.")
            return self
        self.started = True
        self.thread = threading.Thread(target=self.update, args=())
        self.thread.daemon = True 
        self.thread.start()
        print(f"[{self.name}] Iniciada no index {self.src}")
        return self

    def update(self):
        while self.started:
            
            if self.cap is None or not self.cap.isOpened():
                print(f"[{self.name}] Tentando conectar no índice {self.src}...")
                self.cap = cv2.VideoCapture(self.src, cv2.CAP_DSHOW)
                if self.cap.isOpened():

                    self.cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
                    self.cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
                    self.cap.set(cv2.CAP_PROP_BUFFERSIZE, 1)
                    print(f"[{self.name}] Conectada!")
                else:
                    time.sleep(self.reconnect_delay)
                    continue
                

            grabbed, frame = self.cap.read()
            
            with self.read_lock:
                self.grabbed = grabbed
                self.frame = frame
            
            if not grabbed:
                print(f"[{self.name}] Falha na leitura. Reiniciando driver...")
                self.cap.release()
                self.cap = None
                time.sleep(1)
            else:
                time.sleep(0.01)

    def read(self):
        with self.read_lock:
            if self.frame is None or not self.grabbed:
                return None
            return self.frame.copy()

    def stop(self):
        self.started = False
        if self.thread.is_alive():
            self.thread.join()
        if self.cap:
            self.cap.release()
        print(f"[{self.name}] Parada e liberada.")


graph = FilterGraph()
devices = graph.get_input_devices()
idx_first = 0
idx_second = 1 

for i, name in enumerate(devices):
    print(f"{i} : {name}")
    if 'HD User' in name:
        idx_first = i
    if 'Rise' in name:
        idx_second = i


cam_yolo = CameraStream(src=idx_first, name="YOLO-Cam")
cam_qr = CameraStream(src=idx_second, name="QR-Cam")

@asynccontextmanager
async def lifespan(app: FastAPI):
    
    print("--- INICIANDO CÂMERAS ---")
    cam_yolo.start()
    cam_qr.start()
    yield
    
    print("--- DESLIGANDO CÂMERAS ---")
    cam_yolo.stop()
    cam_qr.stop()

app = FastAPI(lifespan=lifespan)

ocr = PaddleOCR(use_angle_cls=True, lang='en')
load_dotenv()
executor = concurrent.futures.ThreadPoolExecutor(max_workers=2)

modelo_yolo = YOLO('models/plate_detector_v2.pt') 
webcam_yolo = YOLO('yolo11l.pt')  
modelo_yolo.to('cuda') 
webcam_yolo.to('cuda') 
url = 'http://192.168.34.38:8080/shot.jpg'
placas_detectadas = deque(maxlen=3)


padrao_placa = re.compile(r"^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$")

SECRET_KEY_ENTRADA = os.getenv("TOKEN_ENTRADA")
SECRET_KEY_SAIDA = os.getenv("TOKEN_SAIDA")
ALGORITHM = "HS256"


class TokenError(Exception): pass
class InvalidToken(TokenError): pass
class NotAuthorized(TokenError): pass

def verificar_token(token: str, secret_key: str):
    """
    Verifica a validade e autorização de um token JWT.
    
    Args:
        token: O token JWT recebido.
        secret_key: A chave secreta para verificação (entrada ou saida).

    Returns:
        O payload do token se for válido e autorizado.

    Raises:
        InvalidToken: Se o token for malformado, expirado ou tiver assinatura inválida.
        NotAuthorized: Se o usuário dentro do token não tiver permissão.
    """
    try:
        payload = jwt.decode(token, secret_key, algorithms=[ALGORITHM])

        user_type = payload.get("tipo")
        
 
        if user_type not in ['o', 'a']:
            raise NotAuthorized(f"Usuário do tipo '{user_type}' não tem permissão.")
        

        return payload

    except jwt.ExpiredSignatureError:
        raise TokenError("Token expirou")
    except JWTError as e:
        raise InvalidToken(f"Token inválido: {e}")

def deve_extrair_ocr(roi_atual, ultima_roi, limiar=25):
    if ultima_roi is None:
        return True

    h = min(roi_atual.shape[0], ultima_roi.shape[0])
    w = min(roi_atual.shape[1], ultima_roi.shape[1])

    diff = np.mean(cv2.absdiff(
        cv2.cvtColor(roi_atual[:h, :w], cv2.COLOR_BGR2GRAY),
        cv2.cvtColor(ultima_roi[:h, :w], cv2.COLOR_BGR2GRAY)
    ))

    return diff > limiar


async def extrair_placa_ocr_async(imagem):
    loop = asyncio.get_running_loop()
    return await loop.run_in_executor(executor, extrair_placa_ocr, imagem)

def extrair_placa_ocr(imagem):
    melhor_texto = ''
    maior_conf = 0.0

    resultado = ocr.ocr(imagem)

    # print (resultado)

    if isinstance(resultado, dict):
        textos = resultado.get('rec_texts', [])
        scores = resultado.get('rec_scores', [])
    elif isinstance(resultado, list):
        textos, scores = [], []
        for linha in resultado:
            for box, (texto, score) in linha:
                textos.append(texto)
                scores.append(score)
        # for linha in resultado:
        #     for item in linha:
        #         box = item[0]          
        #         texto = item[1]        
        #         score = item[2]        
        #         textos.append(texto)
        #         scores.append(score)
    else:
        textos, scores = [], []

    for texto, conf in zip(textos, scores):
        texto_limpo = texto.upper().replace(" ", "").replace("-", "").strip()
        if padrao_placa.fullmatch(texto_limpo) and conf > maior_conf:
            melhor_texto = texto_limpo
            maior_conf = conf

    return melhor_texto, maior_conf

async def read_camera_frame(cap):
    loop = asyncio.get_running_loop()
    return await loop.run_in_executor(executor, cap.read)


@app.websocket("/ws/yolo")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    
    authenticated = False
    dados_usuario = None
    cap = None

    try:
        auth_message_str = await websocket.receive_text()
        
        try:
            auth_data = json.loads(auth_message_str)
            if auth_data.get("type") == "auth" and "token" in auth_data:
                token = auth_data["token"]
                dados_usuario = verificar_token(token, SECRET_KEY_ENTRADA) 

                authenticated = True
                print(f"Usuário autenticado com sucesso: {dados_usuario.get('usuario')}")
                
                await websocket.send_json({"status": "authenticated", "message": "Autenticação bem-sucedida"})
                
            else:
                raise InvalidToken("Formato da mensagem de autenticação inválido.")

        except (json.JSONDecodeError, TokenError) as e:
            print(f"Falha na autenticação: {e}")
            await websocket.close(code=4001, reason=f"Erro de autenticação: {e}")
            return
        
        frame_skip = 3 
        frame_count = 0
        ultima_roi = None
        try:
            while True:
                frame = cam_yolo.read()
                if frame is None:
                    print("Aguardando frame YOLO...")
                    await asyncio.sleep(0.1)
                    continue

                frame_count += 1
                if frame_count % frame_skip != 0:
                    await asyncio.sleep(0.01)
                    continue

                resultados_veiculo = webcam_yolo(frame)
                classes = resultados_veiculo[0].boxes.cls.cpu().numpy() if resultados_veiculo[0].boxes is not None else []

                tipo_veiculo = None
                if len(classes) > 0:
                    for c in classes:
                        label = resultados_veiculo[0].names[int(c)]
                        if label in ["car", "truck", "motorbike"]:
                            if label in ["car", "truck"]:
                                tipo_veiculo = "Carro"
                            else:
                                tipo_veiculo = "Moto"
                            break

                resultados_yolo = modelo_yolo(frame)
                resultado = resultados_yolo[0]
                
                melhor_texto, maior_conf = '', 0
            
                for box in resultado.boxes:
                    confianca_yolo = box.conf[0].item() 
                    coords = box.xyxy[0].tolist()
                    x1, y1, x2, y2 = map(int, coords)
                    roi = frame[y1:y2, x1:x2]
                    if deve_extrair_ocr(roi, ultima_roi):
                        ultima_roi = roi.copy()
                        resultado_ocr = await extrair_placa_ocr_async(roi)
                    else:
                        resultado_ocr = (melhor_texto, maior_conf)
                    if resultado_ocr and len(resultado_ocr) == 2:
                        texto_roi, conf_roi = resultado_ocr
                        
                        if texto_roi and conf_roi > maior_conf:
                            melhor_texto = texto_roi
                            maior_conf = conf_roi

                placa_final = None
                if melhor_texto:
                    placas_detectadas.append(melhor_texto)

                    if len(placas_detectadas) == 3 and len(set(placas_detectadas)) == 1:
                        placa_final = placas_detectadas[0]


                annotated = resultados_yolo[0].plot()
                _, buffer = cv2.imencode('.jpg', annotated)
                jpg_base64 = base64.b64encode(buffer).decode('utf-8')

                await websocket.send_json({
                    'img': jpg_base64,
                    'placa': placa_final if placa_final else None,
                    'confianca': round(maior_conf, 2) if melhor_texto else None,
                    'tipo_veiculo': tipo_veiculo
                })

                await asyncio.sleep(0.1)
        except WebSocketDisconnect:
            print("Cliente YOLO desconectou. (Câmera continua rodando)")
        except Exception as e:
            print(f"Erro no WS YOLO: {e}")

    except WebSocketDisconnect:
        if authenticated:
            print(f"Cliente {dados_usuario.get('usuario')} desconectado.")
        else:
            print("Cliente não autenticado desconectado.")
    except Exception as e:
        print(f"Erro YOLO: {e}")
        try:
            await websocket.close(code=1011)
        except:
            pass


@app.websocket("/ws/qrcode")
async def qrcode_ws(websocket: WebSocket):
    await websocket.accept()
    authenticated = False
    dados_usuario = None

    try:
        auth_message_str = await websocket.receive_text()
        
        try:
            auth_data = json.loads(auth_message_str)
      
            if auth_data.get("type") == "auth" and "token" in auth_data:
                token = auth_data["token"]
                dados_usuario = verificar_token(token, SECRET_KEY_SAIDA) 
                
                authenticated = True
                print(f"Usuário autenticado com sucesso: {dados_usuario.get('usuario')}")
                
                await websocket.send_json({"status": "authenticated", "message": "Autenticação bem-sucedida"})
                
            else:
                raise InvalidToken("Formato da mensagem de autenticação inválido.")

        except (json.JSONDecodeError, TokenError) as e:
            print(f"Falha na autenticação: {e}")
            await websocket.close(code=4001, reason=f"Erro de autenticação: {e}")
            return
        
        detector = cv2.QRCodeDetector()

        try:
            while True:
                frame = cam_qr.read()
            
                if frame is None:
                    await asyncio.sleep(0.1)
                    continue
                    
                data, bbox, _ = detector.detectAndDecode(frame)
                
                _, buffer = cv2.imencode('.jpg', frame)
                jpg_base64 = base64.b64encode(buffer).decode('utf-8')
                try:
                    await websocket.send_json({
                        'img': jpg_base64,
                        'qrcode': data
                    })
                except Exception:
                    break
                
                await asyncio.sleep(0.1)
                
        except WebSocketDisconnect:
            print("Cliente QR desconectou. (Câmera continua rodando)")
    except WebSocketDisconnect:
        if authenticated:
            print(f"Cliente {dados_usuario.get('usuario')} desconectado.")
        else:
            print("Cliente não autenticado desconectado.")
    except Exception as e:
        print(f"Ocorreu um erro inesperado: {e}")
        await websocket.close(code=1011, reason="Erro interno do servidor")
