from fastapi import APIRouter
from models.schemas import ChatRequest, ChatResponse
from state.session import get_session
from engines.chat import ask_data

router = APIRouter()

@router.post("/api/chat", response_model=ChatResponse)
async def chat_endpoint(req: ChatRequest):
    df = get_session(req.session_id)
    answer, image_base64 = await ask_data(df, req.message)
    return ChatResponse(answer=answer, image_base64=image_base64)