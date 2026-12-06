from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from backend.app.services.ai_service import evaluate_writing_with_ai, generate_reading_highlights
from backend.app.routers.auth import get_current_user_optional
from backend.app.routers.vocabulary import get_user_saved_vocab_list

router = APIRouter(prefix="/api/evaluate", tags=["AI Evaluation & Review"])


class EvaluateWritingRequest(BaseModel):
    title: str = Field(..., min_length=1)
    content: str = Field(..., min_length=10)
    category: str = Field("stories", description="stories, articles, letters, emails")
    client_saved_vocab: Optional[List[Dict[str, Any]]] = None


class ReadingHighlightRequest(BaseModel):
    title: str
    content: str
    category: str = "stories"


@router.post("/writing")
async def evaluate_user_writing(
    req: EvaluateWritingRequest,
    current_user: Optional[dict] = Depends(get_current_user_optional),
):
    user_id = current_user["id"] if current_user else "anonymous_guest"
    saved_vocab = await get_user_saved_vocab_list(user_id)

    # Merge any offline-saved client vocab entries not yet present in DB without duplicating words
    if req.client_saved_vocab:
        existing_words = {(v.get("word") or "").strip().lower() for v in saved_vocab}
        for item in req.client_saved_vocab:
            w = (item.get("word") or "").strip()
            if w and w.lower() not in existing_words:
                existing_words.add(w.lower())
                saved_vocab.append({
                    "word": w,
                    "definition": item.get("definition") or "",
                    "source_title": item.get("source_title"),
                })

    result = await evaluate_writing_with_ai(
        title=req.title,
        content=req.content,
        category=req.category,
        saved_vocabularies=saved_vocab,
    )
    return result


@router.post("/reading-highlights")
async def get_reading_highlights(req: ReadingHighlightRequest):
    result = await generate_reading_highlights(
        title=req.title,
        content=req.content,
        category=req.category,
    )
    return result
