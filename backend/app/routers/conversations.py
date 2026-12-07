from typing import Any, Dict, List, Optional
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel

from backend.app.services.conversation_data import get_curated_conversations

router = APIRouter(prefix="/api/conversations", tags=["Conversation Practice"])


class ConversationTurnOut(BaseModel):
    id: str
    speaker: str
    text: str
    start_seconds: Optional[float] = None
    end_seconds: Optional[float] = None


class ConversationOut(BaseModel):
    id: str
    title: str
    main_topic: str
    context: str
    level: str
    description: str
    speakers: List[str]
    tags: List[str] = []
    estimated_listening_minutes: int
    word_count: int
    audio_url: Optional[str] = None
    turns: List[ConversationTurnOut]


class ConversationListResponse(BaseModel):
    items: List[ConversationOut]
    total: int


def _matches_filters(
    item: Dict[str, Any],
    search: Optional[str],
    level: Optional[str],
) -> bool:
    if level and level.strip().upper() != "ALL":
        if item.get("level", "").upper() != level.strip().upper():
            return False

    if search and search.strip():
        q = search.strip().lower()
        haystacks = [
            item.get("title", ""),
            item.get("main_topic", ""),
            item.get("context", ""),
            item.get("description", ""),
            " ".join(item.get("speakers", [])),
            " ".join(item.get("tags", [])),
        ]
        if not any(q in h.lower() for h in haystacks):
            return False

    return True


@router.get("", response_model=ConversationListResponse)
async def list_conversations(
    search: Optional[str] = Query(None),
    level: Optional[str] = Query(None, description="A1, A2, B1, B2, C1, C2"),
):
    all_items = get_curated_conversations()
    filtered = [c for c in all_items if _matches_filters(c, search=search, level=level)]
    return ConversationListResponse(items=filtered, total=len(filtered))


@router.get("/{conversation_id}", response_model=ConversationOut)
async def get_conversation(conversation_id: str):
    for item in get_curated_conversations():
        if item["id"] == conversation_id:
            return item
    raise HTTPException(status_code=404, detail="Conversation not found.")
