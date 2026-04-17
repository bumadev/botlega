import { ChatOpenAI } from "@langchain/openai";
import { SystemMessage } from "@langchain/core/messages";
import { config } from "../config/env.js";
import { systemPrompt } from "./prompt.js";
import { getRetrieverTool } from "./tools/retriever.js";

const llm = new ChatOpenAI({
    model: "gpt-4o-mini",
    temperature: 0.1,
    openAIApiKey: config.openAiKey,
});

export async function expert(state) {
    const tool = await getRetrieverTool(); // singleton, no recarga
    const llmWithTools = llm.bindTools([tool]);

    const newState = {};

    // Invoca el LLM con el historial completo de mensajes (system + history)
    const aiMessage = await llmWithTools.invoke([
        new SystemMessage(systemPrompt()),
        ...state.messages,
    ]);

    // Si no usó la tool, responde directo.
    if (!aiMessage.tool_calls?.length) {
        return { messages: [aiMessage] };
    }

    // Ejecuta todos los tool calls en paralelo
    const toolResults = await Promise.all(
        aiMessage.tool_calls.map((toolCall) =>
            tool.invoke(toolCall.args).then((result) => ({
                role: "tool",
                content: result,
                tool_call_id: toolCall.id,
            }))
        )
    );

    // Segunda invocación: el LLM responde con todos los resultados del manual
    const finalMessage = await llmWithTools.invoke([
        new SystemMessage(systemPrompt()),
        ...state.messages,
        aiMessage,          // mensaje con todos los tool_calls
        ...toolResults,     // un mensaje tool por cada call
    ]);

    newState.messages = [finalMessage];
    
    return newState;
}