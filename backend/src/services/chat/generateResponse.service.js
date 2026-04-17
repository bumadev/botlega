import { createAgent } from "../../agents/index.js";
import { HumanMessage } from "@langchain/core/messages";

// Agent instance
const agent = createAgent();

export async function generateResponse(payload) {
    const response = await agent.invoke({
        messages: [new HumanMessage(payload.message)],
    });

    console.log(response);
    const aiMessage = response.messages.at(-1);

    const content = aiMessage.content;
    const metadata = aiMessage.metadata;

    return {
        content: content,
        time: new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }),
    }
}