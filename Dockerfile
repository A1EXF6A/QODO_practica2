FROM node:22-slim

WORKDIR /app

# Instalar dependencias básicas del sistema, incluyendo Python 3, pip y git para Cover Agent
RUN apt-get update && apt-get install -y \
    git \
    python3 \
    python3-pip \
    python3-venv \
    curl \
    nano \
    && rm -rf /var/lib/apt/lists/*

# Crear y activar un entorno virtual de Python para instalar cover-agent limpiamente
RUN python3 -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"

# Instalar Cover Agent en el entorno virtual
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir git+https://github.com/qodo-ai/qodo-cover.git

# Copiar archivos de dependencias de Node.js
COPY package*.json ./

# Instalar paquetes npm
RUN npm install

# Copiar todo el código fuente del proyecto
COPY . .

# Exponer el puerto de desarrollo
EXPOSE 3000

# Comando por defecto para levantar la API REST de Express
CMD ["npm", "run", "dev"]
