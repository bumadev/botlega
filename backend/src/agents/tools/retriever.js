import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { Chroma } from "@langchain/community/vectorstores/chroma";
import { OpenAIEmbeddings } from "@langchain/openai";
import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { config } from "../../config/env.js";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Se inicializa una sola vez al arrancar el servidor
let retrieverTool = null;

export async function getRetrieverTool() {
    if (retrieverTool) return retrieverTool; // singleton, no recarga en cada llamada

    const embeddings = new OpenAIEmbeddings({ openAIApiKey: config.openAiKey });
    const chromaConfig = { collectionName: "manual_transito", url: "http://localhost:8000" };

    let vectorstore;
    try {
        // Intenta conectarse a la colección existente sin re-embeddear
        vectorstore = await Chroma.fromExistingCollection(embeddings, chromaConfig);
    } catch {
        // La colección no existe: carga el PDF, divide y crea la colección
        const loader = new PDFLoader(join(__dirname, "../docs/codigoTransito.pdf"));
        const docs = await loader.load();

        const splitter = new RecursiveCharacterTextSplitter({
            chunkSize: 1000,
            chunkOverlap: 150,
        });
        const chunks = await splitter.splitDocuments(docs);

        const cleanChunks = chunks.map((chunk) => ({
            ...chunk,
            metadata: {
                source: String(chunk.metadata.source ?? ""),
                page: Number(chunk.metadata.page ?? 0),
            },
        }));

        vectorstore = await Chroma.fromDocuments(cleanChunks, embeddings, chromaConfig);
    }

    const retriever = vectorstore.asRetriever({ k: 4 });

    retrieverTool = tool(
        async ({ query }) => {
            const docs = await retriever.invoke(query);
            return docs.map(d => d.pageContent).join("\n\n");
        },
        {
            name: "consultar_manual",
            description:
                "Consulta el manual cuando el usuario realice cualquier pregunte." +
                "Devuelve los fragmentos más relevantes para responder con precisión.",
            schema: z.object({
                query: z.string().describe("La consulta a buscar en el manual"),
            }),
        }
    );

    return retrieverTool;
}