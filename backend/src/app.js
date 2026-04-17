import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { config } from './config/env.js';
import { routerApi } from './routes/index.js';
import { getRetrieverTool } from './agents/tools/retriever.js';

const app = express();

// --- Middlewares globales ---
app.use(helmet());
app.use(cors({ origin: config.corsOrigin }));
app.use(morgan(config.nodeEnv === 'production' ? 'combined' : 'dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

await getRetrieverTool();

// --- Rutas ---
routerApi(app);

// --- Ruta raíz ---
app.get("/", (req, res) => {
    res.send("<h1 style='text-align: center; font-size: -webkit-xxx-large; padding-top: 18%;'>API 🚀</h1>");
});

// --- 404 catch-all ---
app.use((_req, res) => {
    res.status(404).json({ status: 'error', message: 'Not found' });
});

// --- Error handler global ---
app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(err.status ?? 500).json({
        status: 'error',
        message: config.nodeEnv === 'production' ? 'Server error' : err.message,
    });
});

export default app;
