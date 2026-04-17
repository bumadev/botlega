# BotLega — Chat con Agentes de IA

BotLega es una aplicación de chat impulsada por agentes virtuales inteligentes que responden preguntas de los usuarios con base en información y contexto dado. El caso de uso inicial está orientado al **Código de Tránsito de Colombia**, permitiendo a los usuarios consultar artículos, infracciones, multas y normativas de forma conversacional y en lenguaje natural.

La arquitectura combina un **agente LLM orquestado con LangGraph**, búsqueda semántica sobre documentos (RAG) y una interfaz de chat moderna en Vue 3.

---

## Tabla de contenidos

- [Características](#características)
- [Arquitectura](#arquitectura)
- [Flujo de una consulta](#flujo-de-una-consulta)
- [Tecnologías](#tecnologías)
- [Requisitos previos](#requisitos-previos)
- [Instalación y configuración](#instalación-y-configuración)
- [Variables de entorno](#variables-de-entorno)
- [Scripts disponibles](#scripts-disponibles)
- [Endpoints API](#endpoints-api)
- [Estructura del proyecto](#estructura-del-proyecto)

---

## Características

- Chat conversacional con un agente experto configurado con un prompt de sistema especializado.
- **RAG (Retrieval-Augmented Generation)**: el agente consulta una base de conocimiento vectorial construida a partir de un PDF (Código de Tránsito) antes de responder.
- Respuestas estructuradas: el agente cita el artículo relevante, explica la norma en lenguaje simple y describe posibles consecuencias.
- Historial de conversaciones en el frontend.
- Arquitectura limpia y modular lista para escalar a múltiples dominios y documentos.

---

## Arquitectura

El proyecto está dividido en dos aplicaciones independientes que se comunican a través de una API REST:

```
┌─────────────────────────────────────────────────────────┐
│                        FRONTEND                         │
│              Vue 3 + Vite + Pinia + Element Plus        │
│                                                         │
│   Login  ──►  Chat UI  ──►  POST /api/v1/chat/generate  │
└─────────────────────────┬───────────────────────────────┘
                          │ HTTP
┌─────────────────────────▼───────────────────────────────┐
│                        BACKEND                          │
│                   Node.js + Express                     │
│                                                         │
│  Routes ──► Controller ──► Service ──► LangGraph Agent  │
│                                              │          │
│                              ┌───────────────▼────────┐ │
│                              │    Expert Node (LLM)   │ │
│                              │   GPT-4o-mini + Tools  │ │
│                              └───────────┬────────────┘ │
│                                          │ Tool call    │
│                              ┌───────────▼────────────┐ │
│                              │   RAG Retriever Tool   │ │
│                              │  Chroma Vector DB      │ │
│                              │  (PDF embeddings)      │ │
│                              └────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

### Componentes principales

| Componente | Descripción |
|---|---|
| **Frontend (Vue 3)** | SPA con interfaz de chat, historial de conversaciones, login y estado global con Pinia. |
| **Backend (Express)** | API REST que expone los endpoints de chat y orquesta la ejecución del agente. |
| **LangGraph Agent** | Grafo de estado con un nodo `expert` que invoca el LLM y ejecuta herramientas. |
| **RAG Retriever** | Herramienta del agente que realiza búsqueda semántica en Chroma para obtener fragmentos relevantes del PDF. |
| **Chroma Vector DB** | Base de datos vectorial local que almacena los embeddings del documento de conocimiento. |

---

## Flujo de una consulta

1. El usuario escribe una pregunta en la interfaz de chat.
2. El frontend envía `POST /api/v1/chat/generate` con el mensaje al backend.
3. El controller delega al servicio, que invoca el grafo LangGraph.
4. El nodo `expert` envía el historial de mensajes al LLM (GPT-4o-mini) con el prompt de sistema.
5. El LLM decide llamar a la herramienta `consultar_manual` con una query semántica.
6. El retriever busca en Chroma y devuelve los fragmentos más relevantes del PDF.
7. El LLM recibe los fragmentos y genera una respuesta estructurada (artículo, cita, explicación, consecuencias).
8. La respuesta llega al frontend y se muestra en el chat.

```
Usuario
  │
  ▼
POST /api/v1/chat/generate
  │
  ▼
LangGraph: Expert Node
  │
  ├── [1ª llamada LLM] → decide invocar tool
  │
  ▼
Tool: consultar_manual(query)
  │
  ▼
Chroma → top 4 fragmentos del PDF
  │
  ▼
[2ª llamada LLM] → genera respuesta con contexto
  │
  ▼
AIMessage → Response JSON → Frontend
```

---

## Tecnologías

### Backend

| Tecnología | Versión | Uso |
|---|---|---|
| Node.js | >= 20.0.0 | Runtime |
| Express | ^4.19.2 | Framework HTTP / API REST |
| LangChain Core | ^1.1.39 | Abstracciones LLM y herramientas |
| LangGraph | ^1.2.8 | Orquestación del agente con grafo de estado |
| LangChain OpenAI | ^1.4.3 | Integración con GPT-4o-mini y embeddings |
| LangChain Community | ^1.1.27 | PDF Loader, vector stores |
| ChromaDB | ^3.4.3 | Base de datos vectorial para RAG |
| pdf-parse | ^1.1.4 | Parseo de documentos PDF |
| Helmet | ^7.1.0 | Headers de seguridad HTTP |
| Morgan | ^1.10.0 | Logging de requests HTTP |
| CORS | ^2.8.5 | Manejo de cross-origin |
| dotenv | ^16.4.5 | Variables de entorno |
| Jest + Supertest | ^29.7.0 | Testing |

### Frontend

| Tecnología | Versión | Uso |
|---|---|---|
| Vue 3 | ^3.5.30 | Framework UI reactivo |
| Vite | ^8.0.1 | Build tool y dev server |
| Vue Router | ^5.0.4 | Routing del lado del cliente |
| Pinia | ^3.0.4 | Gestión de estado global |
| Element Plus | ^2.13.6 | Librería de componentes Vue 3 |
| Bootstrap | ^5.3.8 | Framework CSS |
| Axios | ^1.14.0 | Cliente HTTP |
| Sass | ^1.99.0 | Preprocesador CSS |
| FontAwesome | 7.2.0 | Iconografía |
| js-cookie | ^3.0.5 | Manejo de cookies |

---

## Requisitos previos

- **Node.js** >= 20 ([descargar](https://nodejs.org))
- **npm** >= 10
- **Chroma** corriendo localmente en `http://localhost:8000` ([ver docs](https://docs.trychroma.com/))
- **OpenAI API Key** con acceso a `gpt-4o-mini` y embeddings

### Levantar Chroma localmente

```bash
pip install chromadb
chroma run --host localhost --port 8000
```

---

## Instalación y configuración

### 1. Clonar el repositorio

```bash
git clone https://github.com/bumadev/botlega.git
cd botlega
```

### 2. Backend

```bash
cd backend

# Copiar y configurar variables de entorno
cp .env.example .env
# Editar .env con tu OPENAI_API_KEY

# Instalar dependencias
npm install

# Modo desarrollo (recarga automática)
npm run dev
```

La API queda disponible en `http://localhost:3000`.

> Al iniciar el servidor por primera vez, se generan los embeddings del PDF y se almacenan en Chroma. Esto puede tardar unos minutos. En inicios posteriores se reutiliza la colección existente.

### 3. Frontend

```bash
cd frontend

# Copiar variables de entorno
cp .env.example .env

# Instalar dependencias
npm install

# Modo desarrollo
npm run dev
```

La aplicación queda disponible en `http://localhost:5173`.

---

## Variables de entorno

### Backend (`backend/.env`)

```env
PORT=3000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173

# Requerido: clave de API de OpenAI
OPENAI_API_KEY=sk-...

# Opcional: trazabilidad con LangSmith
LANGSMITH_API_KEY=lsv2_pt_...
```

### Frontend (`frontend/.env`)

```env
VITE_APP_NAME=Botlega
VITE_APP_API_URL=http://localhost:3000/api
```

---

## Scripts disponibles

### Backend (`backend/`)

| Script | Descripción |
|---|---|
| `npm run dev` | Inicia con recarga automática (`--watch`) |
| `npm start` | Inicia en modo producción |
| `npm test` | Ejecuta tests con Jest |

### Frontend (`frontend/`)

| Script | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo Vite |
| `npm run build` | Build de producción en `dist/` |
| `npm run preview` | Vista previa del build |

---

## Endpoints API

Base URL: `http://localhost:3000/api/v1`

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/health` | Estado de la API |
| GET | `/chat/conversations` | Historial de conversaciones |
| POST | `/chat/generate` | Genera una respuesta del agente |

### POST `/chat/generate`

**Request body:**
```json
{
  "message": "¿Cuál es la multa por no usar cinturón de seguridad?"
}
```

**Response:**
```json
{
  "response": "Artículo: 131 - Literal D...\nCita: ...\n\nTe lo resumo fácil:\n...\n\n¿Qué podría pasar?\n...",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

---

## Estructura del proyecto

```
botlega/
├── backend/
│   ├── src/
│   │   ├── agents/
│   │   │   ├── index.js          # Compilación del grafo LangGraph
│   │   │   ├── state.js          # Anotaciones de estado del agente
│   │   │   ├── node.js           # Nodo expert con lógica LLM + tools
│   │   │   ├── prompt.js         # Prompt de sistema del agente
│   │   │   ├── tools/
│   │   │   │   └── retriever.js  # Herramienta RAG (consultar_manual)
│   │   │   └── docs/
│   │   │       └── codigoTransito.pdf
│   │   ├── config/
│   │   │   └── env.js            # Carga y validación de variables de entorno
│   │   ├── controllers/
│   │   │   └── chat/
│   │   │       └── chat.controller.js
│   │   ├── routes/
│   │   │   ├── index.js          # Router principal (/api/v1)
│   │   │   └── chat.route.js     # Rutas de chat
│   │   ├── services/
│   │   │   └── chat/
│   │   │       └── generateResponse.service.js
│   │   ├── app.js                # Configuración de Express y middlewares
│   │   └── server.js             # Entry point del servidor
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   │   ├── views/Login.vue
│   │   │   │   └── stores/auth.js
│   │   │   └── chat/
│   │   │       ├── views/Chat.vue
│   │   │       └── services/chatService.js
│   │   ├── layouts/Main.vue
│   │   ├── router/index.js
│   │   ├── plugins/axios.js
│   │   ├── helpers/
│   │   │   ├── http.js
│   │   │   └── notifications.js
│   │   ├── assets/
│   │   ├── App.vue
│   │   └── main.js
│   ├── index.html
│   ├── vite.config.js
│   ├── .env.example
│   └── package.json
│
└── README.md
```

---

## Proxy en desarrollo

El dev server de Vite redirige automáticamente `/api/*` al backend en `http://localhost:3000`, eliminando problemas de CORS en desarrollo.

```js
// vite.config.js
proxy: {
  '/api': {
    target: 'http://localhost:3000',
    changeOrigin: true,
  },
}
```
