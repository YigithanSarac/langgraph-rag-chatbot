import {join} from "node:path";
import {RecursiveCharacterTextSplitter} from "@langchain/textsplitters";
import {MemoryVectorStore} from "@langchain/classic/vectorstores/memory";
import {GoogleGenerativeAIEmbeddings} from "@langchain/google-genai";
import { DirectoryLoader } from "@langchain/classic/document_loaders/fs/directory";
import { TextLoader } from "@langchain/classic/document_loaders/fs/text";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { DocxLoader } from "@langchain/community/document_loaders/fs/docx";


let vectorStore: MemoryVectorStore | undefined;

const buildVectorStore= async()=> {
    const docsPath=join(process.cwd(),"docs");
    const loader=new DirectoryLoader(docsPath,{
        ".txt":(path)=>new TextLoader(path),
        ".pdf":(path)=>new PDFLoader(path),
        ".docx":(path)=>new DocxLoader(path),
    },
    true,
    "ignore",
);
const rawDocs=await loader.load();
const splitter=new RecursiveCharacterTextSplitter({
    chunkSize:500,
    chunkOverlap:100,
});
const documents=await splitter.splitDocuments(rawDocs);

    const embeddings=new GoogleGenerativeAIEmbeddings({
        model:"gemini-embedding-001",
    });

    return MemoryVectorStore.fromDocuments(documents,embeddings);
};

export const getRetriever= async()=>{
    vectorStore ??= await buildVectorStore();
    return vectorStore.asRetriever({
        k:8,
    });
};