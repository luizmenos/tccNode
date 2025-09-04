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

os.environ['KMP_DUPLICATE_LIB_OK'] = 'True'

app = FastAPI()
ocr = PaddleOCR(use_angle_cls=True, lang='en')
load_dotenv()

modelo_yolo = YOLO('models/plate_detector_v2.pt') 
webcam_yolo = YOLO('yolo11x.pt')  
url = 'http://192.168.34.38:8080/shot.jpg'
placas_detectadas = deque(maxlen=3)


padrao_placa = re.compile(r"^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$")

SECRET_KEY_ENTRADA = os.getenv("TOKEN_ENTRADA")
SECRET_KEY_SAIDA = os.getenv("TOKEN_SAIDA")
ALGORITHM = "HS256"

print(SECRET_KEY_ENTRADA)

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

# def verificar_token_ws(token: str):
#     try:
#         payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
#         usuario = payload.get("sub")
#         if usuario != 'usuario_entrada':
#             raise Exception("Usuário inválido")
#     except JWTError:
#         raise Exception("Token inválido")
    
# def verificar_token_ws_traseiro(token: str):
#     try:
#         payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
#         usuario = payload.get("sub")
#         if usuario != 'usuario_saida':
#             raise Exception("Usuário inválido")
#     except JWTError:
#         raise Exception("Token inválido")

def extrair_placa_ocr(imagem):
    melhor_texto = ''
    maior_conf = 0.0

    resultado = ocr.ocr(imagem)

    if isinstance(resultado, dict):
        textos = resultado.get('rec_texts', [])
        scores = resultado.get('rec_scores', [])
    elif isinstance(resultado, list):
        textos, scores = [], []
        for linha in resultado:
            for box, (texto, score) in linha:
                textos.append(texto)
                scores.append(score)
    else:
        textos, scores = [], []

    for texto, conf in zip(textos, scores):
        texto_limpo = texto.upper().replace(" ", "").replace("-", "").strip()
        if padrao_placa.fullmatch(texto_limpo) and conf > maior_conf:
            melhor_texto = texto_limpo
            maior_conf = conf

    return melhor_texto, maior_conf

@app.websocket("/ws/yolo")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()

    authenticated = False
    dados_usuario = None

    try:
        auth_message_str = await websocket.receive_text()
        
        try:
            auth_data = json.loads(auth_message_str)
            # print (auth_data['token'])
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
        
        cap =  cv2.VideoCapture(0)
        while True:
            # img_resp = urllib.request.urlopen(url)
            # img_np = np.array(bytearray(img_resp.read()), dtype=np.uint8)
            # frame = cv2.imdecode(img_np, -1)
            # frame = cv2.resize(frame, (640, 480))
            ret, frame = cap.read()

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
            fallback_usado = False

            for box in resultado.boxes:
                confianca_yolo = box.conf[0].item() 
                coords = box.xyxy[0].tolist()
                x1, y1, x2, y2 = map(int, coords)
                roi = frame[y1:y2, x1:x2]
                resultado_ocr = extrair_placa_ocr(roi)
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
                'tipo_veiculo': tipo_veiculo,
                'fallback_usado': fallback_usado
            })

            await asyncio.sleep(0.3)  
    except WebSocketDisconnect:
        if authenticated:
            print(f"Cliente {dados_usuario.get('usuario')} desconectado.")
        else:
            print("Cliente não autenticado desconectado.")
    except Exception as e:
        print(f"Ocorreu um erro inesperado: {e}")
        await websocket.close(code=1011, reason="Erro interno do servidor")

# @app.websocket("/ws/yoloTraseiro")
# async def websocket_endpoint_saida(websocket: WebSocket):
#     await websocket.accept()
    
#     cap = None
#     authenticated = False
#     dados_usuario = None

#     try:
#         auth_message_str = await websocket.receive_text()
        
#         try:
#             auth_data = json.loads(auth_message_str)
      
#             if auth_data.get("type") == "auth" and "token" in auth_data:
#                 token = auth_data["token"]
#                 dados_usuario = verificar_token(token, SECRET_KEY_SAIDA) 
                
#                 authenticated = True
#                 print(f"Usuário autenticado com sucesso: {dados_usuario.get('usuario')}")
                
#                 await websocket.send_json({"status": "authenticated", "message": "Autenticação bem-sucedida"})
                
#             else:
#                 raise InvalidToken("Formato da mensagem de autenticação inválido.")

#         except (json.JSONDecodeError, TokenError) as e:
#             print(f"Falha na autenticação: {e}")
#             await websocket.close(code=4001, reason=f"Erro de autenticação: {e}")
#             return
        
#         cap =  cv2.VideoCapture(0)
#         if not cap.isOpened():
#             raise Exception("Não foi possível acessar a webcam")
       
#         while True:
#             ret, frame = cap.read()
#             if not ret:
#                 raise Exception("Erro ao capturar frame da webcam")
#             resultados_yolo = modelo_yolo(frame)
#             caixas = resultados_yolo[0].boxes.xyxy.cpu().numpy()

#             melhor_texto, maior_conf = '', 0
#             fallback_usado = False

#             for caixa in caixas:
#                 x1, y1, x2, y2 = map(int, caixa)
#                 roi = frame[y1:y2, x1:x2]
#                 texto_roi, conf_roi = extrair_placa_ocr(roi)
#                 if texto_roi and conf_roi > maior_conf:
#                     melhor_texto = texto_roi
#                     maior_conf = conf_roi

#             annotated = resultados_yolo[0].plot()
#             _, buffer = cv2.imencode('.jpg', annotated)
#             jpg_base64 = base64.b64encode(buffer).decode('utf-8')

#             await websocket.send_json({
#                 'img': jpg_base64,
#                 'placa': melhor_texto if melhor_texto else None,
#                 'confianca': round(maior_conf, 2) if melhor_texto else None,
#                 'fallback_usado': fallback_usado
#             })

#             await asyncio.sleep(0.3) 
#     except WebSocketDisconnect:
#         if authenticated:
#             print(f"Cliente {dados_usuario.get('usuario')} desconectado.")
#         else:
#             print("Cliente não autenticado desconectado.")
#     except Exception as e:
#         print(f"Ocorreu um erro inesperado: {e}")
#         await websocket.close(code=1011, reason="Erro interno do servidor")
#     finally:
#         if cap:
#             cap.release()




# @app.websocket("/ws/qrcode")
# async def qrcode_ws(websocket: WebSocket):
#     await websocket.accept()
#     authenticated = False
#     dados_usuario = None
#     cap = None

#     USE_CAMERA = True

#     try:
#         auth_message_str = await websocket.receive_text()
        
#         try:
#             auth_data = json.loads(auth_message_str)
      
#             if auth_data.get("type") == "auth" and "token" in auth_data:
#                 token = auth_data["token"]
#                 dados_usuario = verificar_token(token, SECRET_KEY_SAIDA) 
                
#                 authenticated = True
#                 print(f"Usuário autenticado com sucesso: {dados_usuario.get('usuario')}")
                
#                 await websocket.send_json({"status": "authenticated", "message": "Autenticação bem-sucedida"})
                
#             else:
#                 raise InvalidToken("Formato da mensagem de autenticação inválido.")

#         except (json.JSONDecodeError, TokenError) as e:
#             print(f"Falha na autenticação: {e}")
#             await websocket.close(code=4001, reason=f"Erro de autenticação: {e}")
#             return
        
#         detector = cv2.QRCodeDetector()
        
#         if USE_CAMERA: 
#             cap =  cv2.VideoCapture(1)
#             while True: 
#                 ret, frame = cap.read()
#                 if not ret or frame is None:
#                     print("⚠️ Falha ao capturar frame, tentando de novo...")
#                     await asyncio.sleep(0.1)
#                     continue
#                 data, bbox, _ = detector.detectAndDecode(frame)
                
#                 _, buffer = cv2.imencode('.jpg', frame)
#                 jpg_base64 = base64.b64encode(buffer).decode('utf-8')
                
#                 try:
#                     await websocket.send_json({
#                         'img': jpg_base64,
#                         'qrcode': data
#                     })
#                 except Exception as e:
#                     print(f"⚠️ Cliente desconectou ou erro no envio: {e}")
#                     break
#                 await asyncio.sleep(0.3) 
#         else: 
#             frame = cv2.imread("images/test/teste-ticket-8e5a97f8-ac63-459e-a047-67bf2e6b3713.png")
#             while True:
#                 data, bbox, _ = detector.detectAndDecode(frame)
                
#                 _, buffer = cv2.imencode('.jpg', frame)
#                 jpg_base64 = base64.b64encode(buffer).decode('utf-8')
                
#                 await websocket.send_json({
#                         'img': jpg_base64,
#                         'qrcode': data
#                     })
#                 await asyncio.sleep(0.3) 
#     except WebSocketDisconnect:
#         if authenticated:
#             print(f"Cliente {dados_usuario.get('usuario')} desconectado.")
#         else:
#             print("Cliente não autenticado desconectado.")
#     except Exception as e:
#         print(f"Ocorreu um erro inesperado: {e}")
#         await websocket.close(code=1011, reason="Erro interno do servidor")
#     finally:
#         if cap and cap.isOpened():
#             cap.release()