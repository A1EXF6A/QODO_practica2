# 🚀 Proyecto 2: Express & TypeScript User Service & Qodo Cover Demo

Este proyecto es una API REST completamente funcional construida con **Express**, **TypeScript** y **Node.js 22**. Ha sido diseñado y estructurado bajo estándares profesionales para demostrar la potencia de la generación automática de pruebas unitarias por IA con **Qodo Cover (Cover Agent)** en entornos TypeScript/Jest.

La aplicación administra usuarios y sus autenticaciones en memoria, con validaciones estrictas y robustas de fortaleza de contraseña, un middleware de control de accesos basado en roles, y un flujo de seguridad crucial que impide que el último administrador activo del sistema sea degradado o eliminado.

---

## 📂 Estructura del Proyecto

```
proyecto-typescript/
├── src/
│   ├── controllers/
│   │   └── user.controller.ts    # Controlador Express (Mapeo HTTP a servicio)
│   ├── middlewares/
│   │   └── auth.middleware.ts    # Middlewares de Autenticación y de Roles
│   ├── routes/
│   │   └── user.routes.ts        # Declaración de rutas de la API de usuarios
│   ├── services/
│   │   └── user.service.ts       # Lógica del negocio (CRUD, Auth, Regla del último admin, Estadísticas)
│   ├── utils/
│   │   └── validators.ts         # Validadores complejos de email y contraseña segura
│   ├── tests/
│   │   └── user.service.test.ts  # Pruebas iniciales con Jest (incompletas)
│   ├── index.ts                  # Inicialización y configuración de Express
├── .env.example
├── .gitignore
├── Dockerfile                    # Imagen Node 22-slim con Python 3 y Cover Agent instalados
├── docker-compose.yml            # Orquestación Docker con volumen de desarrollo
├── jest.config.js                # Configuración de Jest compilando TypeScript y reportando Cobertura Cobertura XML
├── package.json                  # Definición de dependencias npm y scripts de ejecución
├── tsconfig.json                 # Configuración del compilador TypeScript
└── README.md                     # Este archivo de instrucciones
```

---

## 🚀 Requisitos Previos

- Tener instalado **Docker** y **Docker Compose**.
- Contar con una API Key de **OpenRouter** para el uso de la IA de Qodo Cover.

---

## 🛠️ Instrucciones de Ejecución con Docker

### 1. Preparar las Variables de Entorno
Crea tu archivo `.env` local en la carpeta del proyecto a partir del ejemplo:
```bash
cp .env.example .env
```
Asegúrate de configurar la clave `OPENROUTER_API_KEY` en tu entorno para que el contenedor la lea correctamente.

### 2. Construir y Levantar el Contenedor
Arranca el servicio de Node 22 en segundo plano:
```bash
docker compose up --build -d
```

### 3. Entrar a la Shell Interactiva del Contenedor
Para ejecutar comandos y ver reportes de cobertura en tiempo real:
```bash
docker compose exec ts-api bash
```
*Nota: El contenedor de Node.js cuenta con un entorno virtual de Python preconfigurado donde `cover-agent` ya está instalado.*

---

## 🧪 Pruebas Unitarias y Reportes de Cobertura con Jest

Dentro de la shell interactiva (`docker compose exec ts-api bash`), puedes ejecutar los siguientes scripts de npm:

### Ejecutar Pruebas
Ejecuta las pruebas iniciales escritas en Jest:
```bash
npm test
```

### Generar Reporte de Cobertura XML y HTML
Para medir la cobertura del código y generar los reportes necesarios para la integración con Qodo Cover:
```bash
npm run coverage
```
*Este comando generará la carpeta `coverage/` en la raíz del proyecto, conteniendo:*
- `coverage/cobertura-coverage.xml` *(el reporte de cobertura en formato XML Cobertura leído por Cover Agent)*.
- `coverage/lcov-report/index.html` *(el reporte en HTML detallado por líneas para el desarrollador)*.

---

## 🤖 Generación Automática de Pruebas con Qodo Cover

La lógica compleja de seguridad y validaciones no está cubierta inicialmente en `user.service.test.ts`. Utilizaremos Cover Agent para generar automáticamente el 100% de la cobertura para estos archivos.

### Comando para rellenar la cobertura en `src/utils/validators.ts`:
Crea primero el archivo de prueba correspondiente y luego invoca al agente de cobertura:
```bash
touch src/tests/validators.test.ts
cover-agent \
  --model openrouter/google/gemini-2.0-flash-001 \
  --source-file-path "src/utils/validators.ts" \
  --test-file-path "src/tests/validators.test.ts" \
  --project-root "." \
  --code-coverage-report-path "coverage/cobertura-coverage.xml" \
  --test-command "npm run coverage" \
  --test-command-dir "." \
  --coverage-type "cobertura" \
  --desired-coverage 90 \
  --max-iterations 3
```

### Comando para rellenar la cobertura en `src/services/user.service.ts`:
Ejecuta el agente apuntando directamente al servicio de usuarios:
```bash
cover-agent \
  --model openrouter/google/gemini-2.0-flash-001 \
  --source-file-path "src/services/user.service.ts" \
  --test-file-path "src/tests/user.service.test.ts" \
  --project-root "." \
  --code-coverage-report-path "coverage/cobertura-coverage.xml" \
  --test-command "npm run coverage" \
  --test-command-dir "." \
  --coverage-type "cobertura" \
  --desired-coverage 90 \
  --max-iterations 3
```

---

## 🌐 Endpoints Principales de la API

La API estará escuchando en `http://localhost:3000`.

- **POST `/api/users/register`**: Registra un usuario y valida la fortaleza de su contraseña.
- **POST `/api/users/login`**: Realiza la autenticación y devuelve un token de acceso Bearer.
- **GET `/api/users/me`**: Obtiene el perfil del usuario autenticado (requiere cabecera `Authorization: Bearer <token>`).
- **GET `/api/users`**: Obtiene la lista completa de usuarios del sistema (solo rol `admin`).
- **PATCH `/api/users/:id/role`**: Cambia el rol de un usuario. Si se intenta degradar al último administrador activo, el servidor responderá con un error 400.
- **GET `/api/users/stats`**: Obtiene métricas y distribución de usuarios por rol, incluyendo el usuario más antiguo y el más reciente (solo rol `admin`).
