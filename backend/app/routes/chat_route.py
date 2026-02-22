from fastapi import APIRouter
from pydantic import BaseModel

from app.llm.rag_bot import load_rag_bot

router = APIRouter(prefix="/chat", tags=["AI Chatbot"])

rag_chain = load_rag_bot()

class ChatRequest(BaseModel):
    question: str
class ChatResponse(BaseModel):
    answer: str
@router.post("/", response_model=ChatResponse)
def chat(req: ChatRequest):
    answer = rag_chain.invoke(req.question)
    return {"answer": answer}
