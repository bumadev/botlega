import { Annotation, MessagesAnnotation } from "@langchain/langgraph";

// Equivalente a: class State(MessagesState) "usada en python" con campos extra.
export const StateAnnotation = Annotation.Root({
    ...MessagesAnnotation.spec,  // incluye el historial de mensajes con su reducer.
});