import re
import uuid
from datetime import datetime
from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from backend.app.database import db_manager
from backend.app.models.vocabulary import VocabularyCreate, VocabularyOut, VocabularyWord
from backend.app.models.writing import Writing
from backend.app.routers.auth import get_current_user_optional

router = APIRouter(prefix="/api/vocabulary", tags=["Vocabulary Vault"])


class MasteryUpdateRequest(BaseModel):
    mastery: str = "mastered"


def _doc_to_vocab_out(d: VocabularyWord) -> VocabularyOut:
    return VocabularyOut(
        id=str(d.id),
        word=d.word,
        definition=d.definition,
        example_sentence=d.example_sentence,
        synonyms=d.synonyms,
        source_title=d.source_title,
        mastery=d.mastery,
        created_at=d.created_at,
    )


def _dict_to_vocab_out(w: Dict[str, Any]) -> VocabularyOut:
    created_at = w.get("created_at")
    if isinstance(created_at, str):
        try:
            created_at = datetime.fromisoformat(created_at)
        except ValueError:
            created_at = datetime.utcnow()
    elif not isinstance(created_at, datetime):
        created_at = datetime.utcnow()
    return VocabularyOut(
        id=str(w.get("id", w.get("_id"))),
        word=w.get("word", ""),
        definition=w.get("definition", ""),
        example_sentence=w.get("example_sentence", ""),
        synonyms=w.get("synonyms", []),
        source_title=w.get("source_title"),
        mastery=w.get("mastery", "learning"),
        created_at=created_at,
    )


async def get_user_saved_vocab_list(user_id: str) -> List[Dict[str, Any]]:
    """Retrieve all saved vocabulary records as plain dicts for AI cross-referencing."""
    if db_manager.is_connected_to_mongo:
        docs = await VocabularyWord.find(VocabularyWord.user_id == user_id).sort(-VocabularyWord.created_at).to_list()
        return [
            {
                "id": str(d.id),
                "word": d.word,
                "definition": d.definition,
                "example_sentence": d.example_sentence,
                "source_title": d.source_title,
                "mastery": d.mastery,
            }
            for d in docs
        ]
    words = [w for w in db_manager._memory_store["vocabulary_words"] if w.get("user_id") == user_id]
    return [
        {
            "id": str(w.get("id", w.get("_id"))),
            "word": w.get("word", ""),
            "definition": w.get("definition", ""),
            "example_sentence": w.get("example_sentence", ""),
            "source_title": w.get("source_title"),
            "mastery": w.get("mastery", "learning"),
        }
        for w in words
    ]


@router.get("", response_model=List[VocabularyOut])
async def list_vocabulary(current_user: Optional[dict] = Depends(get_current_user_optional)):
    user_id = current_user["id"] if current_user else "anonymous_guest"

    if db_manager.is_connected_to_mongo:
        docs = await VocabularyWord.find(VocabularyWord.user_id == user_id).sort(-VocabularyWord.created_at).to_list()
        return [_doc_to_vocab_out(d) for d in docs]
    words = [w for w in db_manager._memory_store["vocabulary_words"] if w.get("user_id") == user_id]
    return [_dict_to_vocab_out(w) for w in words]


@router.get("/usage")
async def get_vocabulary_usage(current_user: Optional[dict] = Depends(get_current_user_optional)):
    """Check which saved vocabulary words have been applied in the user's own write-ups."""
    from backend.app.services.ai_service import _word_matches_text

    user_id = current_user["id"] if current_user else "anonymous_guest"
    vocab_items = await get_user_saved_vocab_list(user_id)

    if db_manager.is_connected_to_mongo:
        writings = await Writing.find(Writing.author_id == user_id).to_list()
        user_writings = [
            {"id": str(w.id), "title": w.title, "category": w.category, "content": w.content}
            for w in writings
        ]
    else:
        user_writings = [
            {
                "id": str(w.get("id", w.get("_id"))),
                "title": w.get("title", "Untitled"),
                "category": w.get("category", "stories"),
                "content": w.get("content", ""),
            }
            for w in db_manager._memory_store["writings"]
            if str(w.get("author_id")) == str(user_id)
        ]

    usage_map: Dict[str, List[Dict[str, str]]] = {}
    for v in vocab_items:
        matches: List[Dict[str, str]] = []
        for w in user_writings:
            matched_form = _word_matches_text(v["word"], w["content"])
            if matched_form:
                matches.append({
                    "id": w["id"],
                    "title": w["title"],
                    "category": w["category"],
                    "matched_form": matched_form,
                })
        usage_map[v["word"].lower()] = matches

    return {"usage": usage_map, "total_writings_checked": len(user_writings)}


@router.post("", response_model=VocabularyOut)
async def add_vocabulary(req: VocabularyCreate, current_user: Optional[dict] = Depends(get_current_user_optional)):
    user_id = current_user["id"] if current_user else "anonymous_guest"
    word_clean = req.word.strip().lower()
    now = datetime.utcnow()

    if db_manager.is_connected_to_mongo:
        existing = await VocabularyWord.find_one(
            VocabularyWord.user_id == user_id,
            VocabularyWord.word == word_clean,
        )
        if existing:
            return _doc_to_vocab_out(existing)

        doc = VocabularyWord(
            user_id=user_id,
            word=word_clean,
            definition=req.definition or "Saved from reading",
            example_sentence=req.example_sentence or "",
            synonyms=req.synonyms or [],
            source_title=req.source_title,
            mastery="learning",
            created_at=now,
        )
        await doc.insert()
        return _doc_to_vocab_out(doc)
    else:
        for w in db_manager._memory_store["vocabulary_words"]:
            if w.get("user_id") == user_id and w.get("word", "").lower() == word_clean:
                return _dict_to_vocab_out(w)

        new_id = str(uuid.uuid4())
        item = {
            "id": new_id,
            "_id": new_id,
            "user_id": user_id,
            "word": word_clean,
            "definition": req.definition or "Saved from reading",
            "example_sentence": req.example_sentence or "",
            "synonyms": req.synonyms or [],
            "source_title": req.source_title,
            "mastery": "learning",
            "created_at": now.isoformat(),
        }
        db_manager._memory_store["vocabulary_words"].insert(0, item)
        db_manager._save_embedded_store()
        return _dict_to_vocab_out(item)


@router.patch("/{id}/mastery", response_model=VocabularyOut)
async def update_vocabulary_mastery(
    id: str,
    req: MasteryUpdateRequest,
    current_user: Optional[dict] = Depends(get_current_user_optional),
):
    user_id = current_user["id"] if current_user else "anonymous_guest"
    new_mastery = "mastered" if req.mastery == "mastered" else "learning"

    if db_manager.is_connected_to_mongo:
        if not re.fullmatch(r"[0-9a-fA-F]{24}", (id or "").strip()):
            raise HTTPException(status_code=404, detail="Vocabulary word not found.")
        doc = await VocabularyWord.get(id)
        if not doc or doc.user_id != user_id:
            raise HTTPException(status_code=404, detail="Vocabulary word not found.")
        doc.mastery = new_mastery
        await doc.save()
        return _doc_to_vocab_out(doc)
    else:
        for w in db_manager._memory_store["vocabulary_words"]:
            if str(w.get("id", w.get("_id"))) == id and w.get("user_id") == user_id:
                w["mastery"] = new_mastery
                db_manager._save_embedded_store()
                return _dict_to_vocab_out(w)
        raise HTTPException(status_code=404, detail="Vocabulary word not found.")


@router.delete("/{id}")
async def delete_vocabulary(id: str, current_user: Optional[dict] = Depends(get_current_user_optional)):
    user_id = current_user["id"] if current_user else "anonymous_guest"
    if db_manager.is_connected_to_mongo:
        if not re.fullmatch(r"[0-9a-fA-F]{24}", (id or "").strip()):
            return {"success": True}
        doc = await VocabularyWord.get(id)
        if doc and doc.user_id == user_id:
            await doc.delete()
        return {"success": True}
    else:
        db_manager._memory_store["vocabulary_words"] = [
            w
            for w in db_manager._memory_store["vocabulary_words"]
            if not (str(w.get("id", w.get("_id"))) == id and w.get("user_id") == user_id)
        ]
        db_manager._save_embedded_store()
        return {"success": True}
