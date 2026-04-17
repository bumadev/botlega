import express from 'express';
import chatRoutes from './chat.route.js'; 

export function routerApi(app) {
    const router = express.Router();

    app.use('/api/v1', router);

    router.use('/chat', chatRoutes);
}