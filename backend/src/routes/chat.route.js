import express from "express";
import controller from "../controllers/chat/chat.controller.js";

const router = express.Router();

// Routes webhook
router.get("/conversations", controller.getConversations);
router.post("/generate", controller.postGenerateResponse);

export default router;