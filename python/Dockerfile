# syntax=docker/dockerfile:1

ARG PYTHON_VERSION=3.10.0
FROM python:${PYTHON_VERSION}-slim as base

# Instala as dependências de sistema
RUN apt-get update && apt-get install -y libgl1-mesa-glx libglib2.0-0

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# --- INÍCIO DA CORREÇÃO ---

# Cria um usuário não-privilegiado.
# A MUDANÇA: Removemos '--no-create-home' e '--home "/nonexistent"'
# e definimos um diretório home real em /home/appuser
ARG UID=10001
RUN adduser \
    --disabled-password \
    --gecos "" \
    --uid "${UID}" \
    appuser

# Define o WORKDIR para o diretório home do nosso novo usuário
# Isso garante que a aplicação vai rodar a partir de um diretório que ela tem permissão para escrever.
WORKDIR /home/appuser

# --- FIM DA CORREÇÃO ---

# Instala as dependências Python.
# O Docker vai rodar este comando como 'root' e o cache do pip ficará em /root/.cache, o que está correto.
RUN --mount=type=cache,target=/root/.cache/pip \
    --mount=type=bind,source=requirements.txt,target=requirements.txt \
    python -m pip install -r requirements.txt

# Copia o código fonte para o WORKDIR (/home/appuser)
# E define o usuário 'appuser' como o dono dos arquivos. Isso é crucial!
COPY --chown=appuser:appuser . .

# Muda para o usuário não-privilegiado ANTES de rodar a aplicação.
USER appuser

# Expõe a porta
EXPOSE 8000

# Roda a aplicação.
CMD ["fastapi", "run", "plate_detect.py"]