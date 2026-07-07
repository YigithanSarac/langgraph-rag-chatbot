import { BaseMessage, BaseMessageLike } from "@langchain/core/messages";
import { Annotation, messagesStateReducer } from "@langchain/langgraph";
import type {Document} from "@langchain/core/documents";

export const StateAnnotation = Annotation.Root({
  
  messages: Annotation<BaseMessage[], BaseMessageLike[]>({
    reducer: messagesStateReducer,
    default: () => [],
  }),

  documents: Annotation<Document[]>({
    reducer: (_left, right) => right,
    default: () => [],
  })
  
});
