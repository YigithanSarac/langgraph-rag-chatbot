import { StateGraph } from "@langchain/langgraph";
import type { RunnableConfig } from "@langchain/core/runnables";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { StateAnnotation } from "./state.js";
import { getRetriever } from "./retriever.js";

let model: ChatGoogleGenerativeAI | undefined;

const getModel = () => {
  model ??= new ChatGoogleGenerativeAI({
    model: "gemini-2.5-flash",
    temperature: 0.7,
  });

  return model;
};

const getLastUserMessageContent=(state:typeof StateAnnotation.State)=>{
  const lastMessage=state.messages[state.messages.length-1];
  return lastMessage?.content.toString() ?? "";
};

const retrieveDocuments=async(
  state:typeof StateAnnotation.State,
):Promise<typeof StateAnnotation.Update> => {
  const question=getLastUserMessageContent(state);
  const retriever=await getRetriever();
  const documents=await retriever.invoke(question);

  return {
    documents,
  };
};

const callModel = async (
  state: typeof StateAnnotation.State,
  _config: RunnableConfig,
): Promise<typeof StateAnnotation.Update> => {
  console.log("Mevcut konusma gecmisi:", state.messages);
  const context=state.documents.map((document)=>document.pageContent).join("\n\n----\n\n")
  const response = await getModel().invoke([
    {
      role:"system",
      content: `
Sen sadece Türkçe cevap veren, kısa ve net konuşan bir doküman asistanısın.

Aşağıdaki CONTEXT içindeki bilgileri kullanarak cevap ver.
Cevap CONTEXT içinde yoksa "Bu bilgi dokümanda yok." de.

CONTEXT:
${context}
`,
  },
  ...state.messages,
]);

  return {
    messages: [response],
  };
};

export const route = (
  state: typeof StateAnnotation.State,
): "__end__" | "callModel" => {
  const lastMessage = state.messages[state.messages.length - 1];
  if (lastMessage?._getType() === "ai") {
    return "__end__";
  }
  return "callModel";
};

const builder = new StateGraph(StateAnnotation)
  .addNode("retrieveDocuments", retrieveDocuments)
  .addNode("callModel", callModel)
  .addEdge("__start__", "retrieveDocuments")
  .addEdge("retrieveDocuments", "callModel")
  .addConditionalEdges("callModel", route);

export const graph = builder.compile();
graph.name = "Gemini Agent";
