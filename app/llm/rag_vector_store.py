from langchain_community.vectorstores import FAISS
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter
from app.llm.rag_data import get_all_documents

embedding_model = HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-MiniLM-L6-v2"
)
def build_rag_index(db, faiss_path: str = "faiss_index"):
    docs = get_all_documents(db)

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=500,
        chunk_overlap=50
    )

    split_docs = splitter.split_documents(docs)

    vectorstore = FAISS.from_documents(
        split_docs,
        embedding_model
    )

    vectorstore.save_local(faiss_path)
    return vectorstore

