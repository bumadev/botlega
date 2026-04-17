import { generateResponse } from "../../services/chat/generateResponse.service.js";

function getConversations(req, res) {
    const history = [
        {
            id: 1,
            title: 'Estructura de proyecto Vue 3',
            messages: [
                { id: 1, role: 'user', content: '¿Cómo estructuro un proyecto Vue 3 profesional?', time: '10:30' },
                { id: 2, role: 'assistant', content: 'Te recomiendo usar una arquitectura feature-based con módulos por dominio, Pinia para el estado y Vue Router para la navegación.', time: '10:30' },
            ],
        },
        {
            id: 2,
            title: 'Configurar Bootstrap en Vite',
            messages: [
                { id: 1, role: 'user', content: '¿Cómo configuro Bootstrap con SCSS en Vite?', time: '09:15' },
                { id: 2, role: 'assistant', content: 'Instala bootstrap y sass, luego importa bootstrap/scss/bootstrap en tu archivo custom.scss. En Vite no uses el prefijo ~.', time: '09:15' },
            ],
        },
    ];

    res.status(200).json({
        success: true,
        data: history,
    });
}

async function postGenerateResponse(req, res, next) {
    try {
        const { body } = req;
        const response = await generateResponse(body);

        res.status(200).json({
            success: true,
            message: "Respuesta generada correctamente.",
            data: response,
        });
    } catch (err) {
        next(err);
    }
}

export default {
    getConversations,
    postGenerateResponse,
};