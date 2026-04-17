import { StateGraph, START, END } from "@langchain/langgraph";
import { expert } from "./node.js";
import { StateAnnotation } from "./state.js";

export function createAgent() {
    const graph = new StateGraph(StateAnnotation)
        .addNode("expert", expert)
        .addEdge(START, "expert")
        .addEdge("expert", END)
        .compile();

    return graph;
}