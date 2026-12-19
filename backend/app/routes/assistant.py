
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.agents.train_agent import answer_train_question

router = APIRouter(
    prefix="/api/assistant",
    tags=["Railway Assistant"],
)


class AssistantRequest(BaseModel):
    message: str = Field(min_length=1, max_length=500)


@router.post("/chat")
def chat(request: AssistantRequest):
    try:
        result = answer_train_question(request.message)
        return result
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail="Assistant could not process this request. Please try again.",
        ) from error
