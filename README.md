# LangGraph RAG Chatbot

LangChain.js ve LangGraph.js ile gelistirilmis basit bir RAG chatbot prototipi.

Bu proje, `docs/` klasorundeki TXT, PDF ve DOCX dosyalarini okuyup parcalara boler, Gemini embedding modeliyle vektorlestirir, `MemoryVectorStore` icinde arar ve Gemini chat modeliyle dokumana dayali Turkce cevap uretir.

## Amac

Bu calisma iki seyi ogrenmek icin hazirlandi:

- LangChain ile model, embedding, document loader, text splitter ve vector store kullanimi
- LangGraph ile node tabanli agent akisi kurma

Graph akisi:

```text
__start__ -> retrieveDocuments -> callModel -> __end__
```

## Ozellikler

- Gemini 2.5 Flash ile cevap uretimi
- Gemini embedding modeliyle dokuman vektorleme
- TXT, PDF ve DOCX dokuman yukleme
- Recursive chunking
- In-memory vector search
- LangGraph Studio ile gorsel debug
- Turkce dokuman asistani sistem prompt'u

## Kullanilan Teknolojiler

- TypeScript
- LangChain.js
- LangGraph.js
- LangGraph Studio
- Google Gemini
- MemoryVectorStore

## Proje Yapisi

```text
src/agent/
  graph.ts       # LangGraph node'lari ve graph akisi
  retriever.ts   # Dokuman yukleme, chunking, embedding ve vector store
  state.ts       # Graph state tanimi

docs/
  bilgi.txt      # Ornek dokuman
```

## Dokuman Ekleme

Kendi dokumanlarinizi denemek icin `docs/` klasorune TXT, PDF veya DOCX dosyalari ekleyebilirsiniz:

```text
docs/
  bilgi.txt
  kendi-dokumaniniz.pdf
  rapor.docx
```

Public repo temiz kalsin diye PDF ve DOCX dosyalari git tarafinda ignore edilir. Lokal olarak `docs/` klasorune ekleyip LangGraph server'i yeniden baslatarak test edebilirsiniz.

## Kurulum

Bagimliliklari kur:

```bash
npm install
```

`.env` dosyasi olustur:

```bash
GOOGLE_API_KEY=your_google_api_key
```

LangGraph gelistirme sunucusunu baslat:

```bash
npx @langchain/langgraph-cli dev
```

## Studio Input Ornegi

LangGraph Studio'da `Messages` alanina:

```yaml
- role: user
  content: "Bu dokumanda hangi arama algoritmalari anlatiliyor?"
```

`Documents` alani bos birakilabilir. Bu alan `retrieveDocuments` node'u tarafindan doldurulur.

## RAG Akisi

1. Kullanici mesaji `messages` state alanina gelir.
2. `retrieveDocuments` node'u son kullanici mesajini alir.
3. `docs/` klasorundeki dosyalar loader'lar ile okunur.
4. Dokumanlar `RecursiveCharacterTextSplitter` ile chunk'lara ayrilir.
5. Chunk'lar `gemini-embedding-001` ile embedding'e cevrilir.
6. `MemoryVectorStore` en alakali chunk'lari bulur.
7. Bulunan chunk'lar `documents` state alanina yazilir.
8. `callModel` node'u context'i sistem prompt'una ekler.
9. Gemini modeli dokumana dayali cevap uretir.

## Onemli Notlar

- `MemoryVectorStore` kalici degildir. Sunucu yeniden basladiginda dokumanlar tekrar okunur ve embedding'ler yeniden olusturulur.
- Yeni dokuman ekledikten sonra LangGraph server'ini yeniden baslatmak gerekir.
- Taranmis gorsel PDF'lerde metin cikarimi sinirli olabilir. OCR gerekebilir.
- Buyuk dokumanlarda `k`, `chunkSize` ve `chunkOverlap` ayarlari cevap kalitesini etkiler.

## Gelistirme Fikirleri

- Kalici vector database: Chroma, Qdrant, Pinecone veya pgvector
- Kaynak gosterme
- Dosya yukleme arayuzu
- Supervisor agent ve sub-agent mimarisi
- OCR destekli PDF okuma
- Testlerin RAG akisina gore guncellenmesi

## Komutlar

Build:

```bash
npm run build
```

Unit test:

```bash
npm test
```

Lint:

```bash
npm run lint
```
