import os
import time
from threading import Thread

from langchain_groq import ChatGroq
from langchain_community.vectorstores import FAISS
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnablePassthrough, RunnableLambda

from app.core.config import GROQ_API_KEY
from app.db.session import SessionLocal
from app.llm.rag_vector_store import build_rag_index, get_all_documents

# Embedding model
embedding_model = HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-MiniLM-L6-v2"
)

# Global vectorstore
vectorstore = None

def format_docs(docs):
    """Combine all document page contents into a single string for LLM."""
# optional for debugging
    return "\n\n".join(d.page_content for d in docs)

def update_index_periodically(interval: int = 60):
    """Background thread to rebuild vectorstore from DB every `interval` seconds."""
    global vectorstore
    while True:
        try:
            db = SessionLocal()
            vectorstore = build_rag_index(db)
            db.close()
            print(f"[RAG] Vectorstore updated from DB at {time.strftime('%Y-%m-%d %H:%M:%S')}")
        except Exception as e:
            print(f"[RAG] Error updating vectorstore: {e}")
        time.sleep(interval)

def load_rag_bot():
    """Create the RAG chain with the latest vectorstore."""
    global vectorstore

    if vectorstore is None:
        # Initial build if not already built
        db = SessionLocal()
        vectorstore = build_rag_index(db)
        db.close()

        # Start background updater thread
        Thread(target=update_index_periodically, args=(30,), daemon=True).start()

    retriever = vectorstore.as_retriever(k=4)

    llm = ChatGroq(
        model="llama-3.1-8b-instant",
        temperature=0.2,
        api_key=GROQ_API_KEY
    )

    prompt = ChatPromptTemplate.from_template("""
You are a Task Management Assistant.
Answer ONLY using the given context.
If the answer is not in the context, say:
"Sorry, I don't know."

Context:
{context}

Question:
{question}
""")

    rag_chain = (
        {
            "context": retriever | RunnableLambda(format_docs),
            "question": RunnablePassthrough()
        }
        | prompt
        | llm
        | StrOutputParser()
    )

    return rag_chain
