from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.responses import JSONResponse
import cv2
import numpy as np
from paddleocr import PaddleOCR
from ultralytics import YOLO
import os
import re
from fastapi import Depends
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError

# Ajuste do ambiente (se necessário)
os.environ['KMP_DUPLICATE_LIB_OK'] = 'True'

app = FastAPI()
ocr = PaddleOCR(
    use_angle_cls=True,  
    lang='en',
)
modelo_yolo = YOLO('models/plate_detector.pt')

# Regex para placas do Brasil
padrao_placa = re.compile(r"^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$")

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")  # a URL do token pode ser falsa se não usar login real
SECRET_KEY = "cea087b3f18016b43e0121741941f16f3e4cdc6c630464871a1b368a61410ab0"
ALGORITHM = "HS256"

# Função para validar token
def verificar_token(token: str = Depends(oauth2_scheme)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        usuario = payload.get("sub")
        if usuario != 'usuario_teste':
            raise HTTPException(status_code=401, detail="Usuário inválido")
        return usuario
    except JWTError:
        raise HTTPException(status_code=401, detail="Token inválido")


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

@app.post("/ocr")
async def ocr_placa(imagem: UploadFile = File(...), usuario: str = Depends(verificar_token)):
    
    try:
        contents = await imagem.read()
        img_np = np.frombuffer(contents, np.uint8)
        frame = cv2.imdecode(img_np, cv2.IMREAD_COLOR)

        if frame is None:
            raise HTTPException(status_code=400, detail="Imagem inválida")

        melhor_texto, maior_conf = extrair_placa_ocr(frame)
        fallback_usado = False

        if not melhor_texto:
            fallback_usado = True
            resultados_yolo = modelo_yolo(frame)
            caixas = resultados_yolo[0].boxes.xyxy.cpu().numpy()

            for caixa in caixas:
                x1, y1, x2, y2 = map(int, caixa)
                roi = frame[y1:y2, x1:x2]
                texto_roi, conf_roi = extrair_placa_ocr(roi)
                if texto_roi and conf_roi > maior_conf:
                    melhor_texto = texto_roi
                    maior_conf = conf_roi

        if melhor_texto:
            return {
                'placa': melhor_texto,
                'confianca': round(maior_conf, 2),
                'fallback_usado': fallback_usado
            }
        else:
            return {
                'placa': None,
                'mensagem': 'Nenhuma placa válida detectada',
                'fallback_usado': fallback_usado
            }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao processar a imagem: {str(e)}")
