import re
import uuid
from datetime import datetime, timedelta
from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status

from backend.app.database import db_manager
from backend.app.models.writing import (
    CategoryProgressOut,
    TimelinePointOut,
    WeeklyImprovementOut,
    WeeklyMetricOut,
    Writing,
    WritingCreate,
    WritingListResponse,
    WritingOut,
    WritingUpdate,
)
from backend.app.routers.auth import get_current_user_optional, get_current_user_required
from backend.app.services.ai_service import heuristic_evaluate_writing
from backend.app.services.conversation_data import get_curated_conversations

router = APIRouter(prefix="/api/writings", tags=["Writings"])

CEFR_TO_RANK = {
    "PRE-A1": 0,
    "A1": 1,
    "A2": 2,
    "B1": 3,
    "B2": 4,
    "C1": 5,
    "C2": 6,
}
RANK_TO_CEFR = {
    0: "Pre-A1",
    1: "A1",
    2: "A2",
    3: "B1",
    4: "B2",
    5: "C1",
    6: "C2",
}
CEFR_BASELINE_SCORE = {
    "PRE-A1": 35,
    "A1": 62,
    "A2": 74,
    "B1": 83,
    "B2": 89,
    "C1": 94,
    "C2": 98,
}


def calculate_meta(content: str):
    words = re.findall(r"\b\w+\b", content)
    count = len(words)
    reading_time = max(1, round(count / 200))
    return count, reading_time


def _normalize_cefr(level: Optional[str]) -> str:
    if not level:
        return "A1"
    cleaned = level.strip().upper()
    if cleaned in CEFR_TO_RANK:
        return RANK_TO_CEFR[CEFR_TO_RANK[cleaned]]
    return "A1"


def _parse_dt(val: Any) -> datetime:
    if isinstance(val, datetime):
        return val
    if isinstance(val, str):
        try:
            return datetime.fromisoformat(val)
        except ValueError:
            pass
    return datetime.utcnow()


def _doc_to_out(d: Writing) -> WritingOut:
    return WritingOut(
        id=str(d.id),
        title=d.title,
        category=d.category,
        topic=d.topic,
        level=_normalize_cefr(d.level),
        status=d.status,
        visibility=d.visibility,
        author_id=d.author_id,
        author_name=d.author_name or "Anonymous Writer",
        description=d.description or "",
        content=d.content,
        tags=d.tags,
        word_count=d.word_count,
        reading_time_minutes=d.reading_time_minutes,
        is_sample=d.is_sample,
        created_at=d.created_at,
        updated_at=d.updated_at,
        ai_evaluation=d.ai_evaluation,
    )


def _dict_to_out(d: Dict[str, Any]) -> WritingOut:
    doc_id = str(d.get("id", d.get("_id")))
    return WritingOut(
        id=doc_id,
        title=d.get("title", "Untitled"),
        category=d.get("category", "stories"),
        topic=d.get("topic", "General"),
        level=_normalize_cefr(d.get("level", "B1")),
        status=d.get("status", "published"),
        visibility=d.get("visibility", "public"),
        author_id=d.get("author_id"),
        author_name=d.get("author_name") or "Author",
        description=d.get("description") or "",
        content=d.get("content", ""),
        tags=d.get("tags", []),
        word_count=d.get("word_count", 0),
        reading_time_minutes=d.get("reading_time_minutes", 1),
        is_sample=d.get("is_sample", False),
        created_at=_parse_dt(d.get("created_at")),
        updated_at=_parse_dt(d.get("updated_at")),
        ai_evaluation=d.get("ai_evaluation"),
    )


def _check_ownership_permission(owner_id: Optional[str], current_user: Optional[dict], action: str = "access"):
    if not owner_id:
        return
    if owner_id == "anonymous_guest":
        if current_user is not None and current_user.get("role") != "admin":
            raise HTTPException(
                status_code=403,
                detail=f"Cannot {action} guest writing from another signed-in account.",
            )
        return
    if not current_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Please sign in to {action} this private writing.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if str(owner_id) != str(current_user["id"]) and current_user.get("role") != "admin":
        raise HTTPException(
            status_code=403,
            detail=f"Cannot {action} someone else's writing.",
        )


async def _fetch_user_writings(user_id: str) -> List[WritingOut]:
    if db_manager.is_connected_to_mongo:
        docs = await Writing.find(Writing.author_id == user_id).sort(-Writing.updated_at).to_list()
        return [_doc_to_out(d) for d in docs]
    my_items = [
        w for w in db_manager._memory_store["writings"]
        if str(w.get("author_id")) == str(user_id)
    ]
    items = [_dict_to_out(w) for w in my_items]
    items.sort(key=lambda x: x.updated_at, reverse=True)
    return items


@router.get("", response_model=WritingListResponse)
async def list_public_writings(
    category: Optional[str] = Query(None, description="stories, articles, letters, emails"),
    search: Optional[str] = Query(None),
    level: Optional[str] = Query(None, description="A1, A2, B1, B2, C1, C2"),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
):
    if db_manager.is_connected_to_mongo:
        query = Writing.find(Writing.visibility == "public")
        if category:
            query = query.find(Writing.category == category.lower())
        if level:
            query = query.find(Writing.level == level.upper())
        if search:
            regex = re.compile(search, re.IGNORECASE)
            query = query.find({
                "$or": [
                    {"title": {"$regex": regex}},
                    {"description": {"$regex": regex}},
                    {"tags": {"$in": [regex]}},
                ]
            })

        total = await query.count()
        docs = await query.sort(-Writing.created_at).skip(skip).limit(limit).to_list()
        return WritingListResponse(
            items=[_doc_to_out(d) for d in docs],
            total=total,
            category=category,
        )
    else:
        all_items = db_manager._memory_store["writings"]
        filtered = [w for w in all_items if w.get("visibility", "public") == "public"]

        if category:
            filtered = [w for w in filtered if w.get("category", "").lower() == category.lower()]
        if level:
            filtered = [w for w in filtered if w.get("level", "").upper() == level.upper()]
        if search:
            s_lower = search.lower()
            filtered = [
                w for w in filtered
                if s_lower in w.get("title", "").lower()
                or s_lower in w.get("description", "").lower()
                or any(s_lower in t.lower() for t in w.get("tags", []))
            ]

        total = len(filtered)
        paged = filtered[skip : skip + limit]
        return WritingListResponse(
            items=[_dict_to_out(d) for d in paged],
            total=total,
            category=category,
        )


@router.get("/meta/summary")
async def get_library_summary():
    """Return live public piece counts across all four reading/writing rooms plus curated conversations."""
    categories = ["stories", "articles", "letters", "emails"]
    counts: Dict[str, int] = {}

    if db_manager.is_connected_to_mongo:
        for cat in categories:
            counts[cat] = await Writing.find(
                Writing.visibility == "public",
                Writing.category == cat,
            ).count()
    else:
        public_items = [
            w for w in db_manager._memory_store["writings"]
            if w.get("visibility", "public") == "public"
        ]
        for cat in categories:
            counts[cat] = sum(1 for w in public_items if (w.get("category") or "").lower() == cat)

    convs_count = len(get_curated_conversations())
    writings_total = sum(counts.values())
    return {
        "counts": counts,
        "writings_total": writings_total,
        "conversations_total": convs_count,
        "library_total": writings_total + convs_count,
    }


@router.get("/user/mine", response_model=WritingListResponse)
async def get_my_writings(current_user: dict = Depends(get_current_user_required)):
    items = await _fetch_user_writings(current_user["id"])
    return WritingListResponse(items=items, total=len(items))


@router.get("/user/records", response_model=WritingListResponse)
async def get_user_writeup_records(
    category: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    level: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    current_user: Optional[dict] = Depends(get_current_user_optional),
):
    """Retrieve full record of all written write-ups (drafts and published) for the current user or guest."""
    user_id = current_user["id"] if current_user else "anonymous_guest"
    items = await _fetch_user_writings(user_id)

    if category and category != "all":
        items = [w for w in items if w.category.lower() == category.lower()]
    if status_filter and status_filter != "all":
        items = [w for w in items if w.status.lower() == status_filter.lower()]
    if level and level != "All":
        items = [w for w in items if w.level.upper() == level.upper()]
    if search:
        q = search.lower()
        items = [
            w for w in items
            if q in w.title.lower() or q in w.topic.lower() or q in w.content.lower()
        ]

    return WritingListResponse(items=items, total=len(items), category=category)


@router.get("/user/weekly-improvement", response_model=WeeklyImprovementOut)
async def get_weekly_improvement(
    current_user: Optional[dict] = Depends(get_current_user_optional),
):
    """Calculate weekly CEFR progression, write-up counts, and writing reminder status."""
    user_id = current_user["id"] if current_user else "anonymous_guest"
    items = await _fetch_user_writings(user_id)

    now_utc = datetime.utcnow()
    now_local = datetime.now()

    def get_writing_level_and_score(w: WritingOut):
        eval_data = w.ai_evaluation or {}
        raw_lvl = eval_data.get("cefr_level") or w.level
        norm_lvl = _normalize_cefr(raw_lvl)
        rank = CEFR_TO_RANK.get(norm_lvl.upper(), 1)
        raw_score = eval_data.get("score")
        score = int(raw_score) if isinstance(raw_score, (int, float)) else CEFR_BASELINE_SCORE.get(norm_lvl.upper(), 62)
        return norm_lvl, rank, score

    # Sort oldest -> newest for chronological curve
    chronological = sorted(items, key=lambda x: x.created_at)

    timeline: List[TimelinePointOut] = []
    buckets: Dict[int, List[tuple]] = {0: [], 1: [], 2: [], 3: []}

    for w in chronological:
        norm_lvl, rank, score = get_writing_level_and_score(w)
        # Age relative to now
        age_seconds = max(0.0, (now_utc - w.created_at).total_seconds())
        age_days = int(age_seconds // 86400)
        bucket_idx = age_days // 7
        if bucket_idx in buckets:
            buckets[bucket_idx].append((w, norm_lvl, rank, score))

        timeline.append(
            TimelinePointOut(
                id=w.id,
                title=w.title,
                category=w.category,
                cefr_level=norm_lvl,
                cefr_rank=rank,
                score=score,
                word_count=w.word_count,
                status=w.status,
                visibility=w.visibility,
                date_label=w.created_at.strftime("%b %d"),
                created_at=w.created_at,
            )
        )

    # Build 4-week breakdown (oldest -> newest: 3 Weeks Ago, 2 Weeks Ago, Last Week, This Week)
    week_labels = {
        3: "3 Weeks Ago",
        2: "2 Weeks Ago",
        1: "Last Week",
        0: "This Week",
    }
    weekly_breakdown: List[WeeklyMetricOut] = []
    for b_idx in [3, 2, 1, 0]:
        end_local = now_local - timedelta(days=b_idx * 7)
        start_local = now_local - timedelta(days=b_idx * 7 + 6)
        date_range = f"{start_local.strftime('%b %d')} – {end_local.strftime('%b %d')}"
        entries = buckets[b_idx]
        count = len(entries)
        if count > 0:
            avg_rank = round(sum(e[2] for e in entries) / count, 2)
            max_rank = max(e[2] for e in entries)
            avg_score = round(sum(e[3] for e in entries) / count)
            avg_lvl = RANK_TO_CEFR.get(round(avg_rank), "A1")
            high_lvl = RANK_TO_CEFR.get(max_rank, "A1")
            words_sum = sum(e[0].word_count for e in entries)
        else:
            avg_rank = None
            avg_lvl = None
            high_lvl = None
            avg_score = None
            words_sum = 0

        weekly_breakdown.append(
            WeeklyMetricOut(
                week_label=week_labels[b_idx],
                date_range=date_range,
                write_up_count=count,
                avg_cefr_rank=avg_rank,
                avg_cefr_level=avg_lvl,
                highest_cefr_level=high_lvl,
                avg_score=avg_score,
                total_words=words_sum,
            )
        )

    total_write_ups = len(chronological)
    this_week_entries = buckets[0]
    last_week_entries = buckets[1]
    this_week_count = len(this_week_entries)
    last_week_count = len(last_week_entries)
    weekly_count_change = this_week_count - last_week_count
    total_words_written = sum(w.word_count for w in chronological)
    this_week_words = sum(e[0].word_count for e in this_week_entries)

    # Strict reminder logic: if user has NOT written more than 1 write-up (<= 1)
    needs_reminder = this_week_count <= 1
    if total_write_ups == 0:
        reminder_title = "Writing Habit Reminder: Start Your First Write-Up!"
        reminder_message = (
            "You haven't recorded any write-ups yet. Write more than 1 piece this week (at least 2) "
            "in the Writing Studio to establish your baseline and unlock weekly CEFR progression tracking."
        )
    elif this_week_count == 0:
        reminder_title = "Weekly Writing Reminder: 0 Write-Ups This Week"
        reminder_message = (
            "You haven't written any write-ups this week yet. Write more than 1 write-up (at least 2 pieces) "
            "this week to keep sharpening your craft and measure your weekly CEFR improvement!"
        )
    elif this_week_count == 1:
        reminder_title = "Almost There: 1 Write-Up Written This Week"
        reminder_message = (
            "You have written 1 write-up this week. Write at least 1 more piece (more than 1 write-up total this week) "
            "so we can compare your drafts and track your weekly CEFR improvement!"
        )
    else:
        reminder_title = f"Weekly Goal Reached: {this_week_count} Write-Ups This Week!"
        reminder_message = (
            f"Great discipline! You've written {this_week_count} write-ups this week (above the 1 write-up minimum), "
            "giving you clear weekly CEFR growth insights."
        )

    # Calculate CEFR improvement
    current_cefr_level: Optional[str] = None
    previous_cefr_level: Optional[str] = None
    highest_cefr_level: Optional[str] = None
    cefr_level_change = 0
    current_avg_score: Optional[int] = None
    score_change: Optional[int] = None

    if total_write_ups > 0:
        all_ranks = [p.cefr_rank for p in timeline]
        highest_cefr_level = RANK_TO_CEFR.get(max(all_ranks), "A1")

        # Find current level/score (prefer This Week average/latest, fallback to latest overall)
        if this_week_count > 0:
            this_avg_rank = round(sum(e[2] for e in this_week_entries) / this_week_count)
            current_cefr_level = RANK_TO_CEFR.get(this_avg_rank, "A1")
            current_avg_score = round(sum(e[3] for e in this_week_entries) / this_week_count)
        else:
            latest_pt = timeline[-1]
            this_avg_rank = latest_pt.cefr_rank
            current_cefr_level = latest_pt.cefr_level
            current_avg_score = latest_pt.score

        # Compare against previous active week, or earliest-vs-latest if >= 2 write-ups exist
        prev_entries = last_week_entries or buckets[2] or buckets[3]
        if this_week_count > 0 and prev_entries:
            prev_avg_rank = round(sum(e[2] for e in prev_entries) / len(prev_entries))
            prev_avg_score = round(sum(e[3] for e in prev_entries) / len(prev_entries))
            previous_cefr_level = RANK_TO_CEFR.get(prev_avg_rank, "A1")
            cefr_level_change = this_avg_rank - prev_avg_rank
            score_change = current_avg_score - prev_avg_score

            if cefr_level_change > 0:
                improvement_summary = (
                    f"Excellent weekly climb! Your average level improved by +{cefr_level_change} CEFR band"
                    f"{'s' if cefr_level_change > 1 else ''} ({previous_cefr_level} → {current_cefr_level})."
                )
            elif cefr_level_change == 0:
                if score_change > 0:
                    improvement_summary = (
                        f"Consistent mastery at CEFR {current_cefr_level} with a +{score_change} point quality boost over prior week!"
                    )
                else:
                    improvement_summary = (
                        f"Holding steady at CEFR {current_cefr_level} across {this_week_count} piece"
                        f"{'' if this_week_count == 1 else 's'} this week."
                    )
            else:
                improvement_summary = (
                    f"Practicing new formats at CEFR {current_cefr_level} (prior week was {previous_cefr_level}). Keep pushing forward!"
                )
        elif total_write_ups >= 2:
            first_pt = timeline[0]
            latest_pt = timeline[-1]
            previous_cefr_level = first_pt.cefr_level
            current_cefr_level = latest_pt.cefr_level
            cefr_level_change = latest_pt.cefr_rank - first_pt.cefr_rank
            score_change = latest_pt.score - first_pt.score

            if cefr_level_change > 0:
                improvement_summary = (
                    f"Great progress across your write-ups! You evolved from CEFR {first_pt.cefr_level} to {latest_pt.cefr_level}."
                )
            elif score_change > 0:
                improvement_summary = (
                    f"Strong upward momentum at CEFR {latest_pt.cefr_level} (+{score_change} quality points from your first piece)!"
                )
            else:
                improvement_summary = (
                    f"Active practice across {total_write_ups} write-ups at CEFR {latest_pt.cefr_level}."
                )
        else:
            improvement_summary = (
                f"Starting baseline recorded at CEFR {current_cefr_level}. Add at least 1 more write-up to track CEFR growth!"
            )
    else:
        improvement_summary = "No written pieces recorded yet. Open the Writing Studio to begin your CEFR growth journey."

    # Format / category breakdown
    category_breakdown: List[CategoryProgressOut] = []
    for cat in ["stories", "articles", "letters", "emails"]:
        cat_pts = [p for p in timeline if p.category.lower() == cat]
        if cat_pts:
            best_rank = max(p.cefr_rank for p in cat_pts)
            category_breakdown.append(
                CategoryProgressOut(
                    category=cat,
                    count=len(cat_pts),
                    best_cefr_level=RANK_TO_CEFR.get(best_rank, "A1"),
                    latest_cefr_level=cat_pts[-1].cefr_level,
                    total_words=sum(p.word_count for p in cat_pts),
                )
            )
        else:
            category_breakdown.append(
                CategoryProgressOut(
                    category=cat,
                    count=0,
                    best_cefr_level=None,
                    latest_cefr_level=None,
                    total_words=0,
                )
            )

    # Next-step tailored tips
    next_step_tips: List[str] = []
    if this_week_count <= 1:
        next_step_tips.append("Write at least 2 pieces this week (> 1 write-up) so you build momentum and unlock comparative CEFR tracking.")
    empty_cats = [c.category.capitalize() for c in category_breakdown if c.count == 0]
    if empty_cats:
        next_step_tips.append(f"Try expanding into a new format: you haven't practiced {', '.join(empty_cats[:2])} yet.")
    if current_cefr_level in [None, "Pre-A1", "A1"]:
        next_step_tips.append("Aim for 60+ words with linking words like 'because', 'however', and 'meanwhile' to reach CEFR A2.")
    elif current_cefr_level == "A2":
        next_step_tips.append("Use sensory details and past/future tense transitions in the Studio to climb from A2 to B1.")
    elif current_cefr_level == "B1":
        next_step_tips.append("Incorporate nuanced vocabulary and multi-clause reasoning (250+ words) to advance from B1 to B2.")
    else:
        next_step_tips.append("Continue running Gemini AI checks on every draft to polish stylistic precision toward C1/C2.")

    return WeeklyImprovementOut(
        total_write_ups=total_write_ups,
        this_week_count=this_week_count,
        last_week_count=last_week_count,
        weekly_count_change=weekly_count_change,
        needs_reminder=needs_reminder,
        reminder_title=reminder_title,
        reminder_message=reminder_message,
        weekly_goal=2,
        current_cefr_level=current_cefr_level,
        highest_cefr_level=highest_cefr_level,
        previous_cefr_level=previous_cefr_level,
        cefr_level_change=cefr_level_change,
        improvement_summary=improvement_summary,
        current_avg_score=current_avg_score,
        score_change=score_change,
        total_words_written=total_words_written,
        this_week_words=this_week_words,
        weekly_breakdown=weekly_breakdown,
        timeline=timeline,
        category_breakdown=category_breakdown,
        next_step_tips=next_step_tips[:3],
    )


def _is_valid_object_id(val: str) -> bool:
    return bool(re.fullmatch(r"[0-9a-fA-F]{24}", (val or "").strip()))


@router.get("/{id}", response_model=WritingOut)
async def get_writing_by_id(id: str, current_user: Optional[dict] = Depends(get_current_user_optional)):
    if db_manager.is_connected_to_mongo:
        if not _is_valid_object_id(id):
            raise HTTPException(status_code=404, detail="Writing not found.")
        doc = await Writing.get(id)
        if not doc:
            raise HTTPException(status_code=404, detail="Writing not found.")
        if doc.visibility == "private":
            _check_ownership_permission(doc.author_id, current_user, "view")
        return _doc_to_out(doc)
    else:
        matched = None
        for w in db_manager._memory_store["writings"]:
            if str(w.get("id")) == id or str(w.get("_id")) == id:
                matched = w
                break
        if not matched:
            raise HTTPException(status_code=404, detail="Writing not found.")

        if matched.get("visibility") == "private":
            _check_ownership_permission(matched.get("author_id"), current_user, "view")
        return _dict_to_out(matched)


@router.post("", response_model=WritingOut)
async def create_writing(req: WritingCreate, current_user: Optional[dict] = Depends(get_current_user_optional)):
    author_id = current_user["id"] if current_user else "anonymous_guest"
    author_name = current_user["full_name"] if current_user else "Guest Writer"
    word_count, reading_time = calculate_meta(req.content)

    # Determine CEFR level: use provided level (unless omitted or "AUTO"), else estimate with heuristic engine
    if not req.level or req.level.upper() == "AUTO":
        if req.ai_evaluation and req.ai_evaluation.get("cefr_level"):
            resolved_level = _normalize_cefr(req.ai_evaluation["cefr_level"])
        else:
            heuristic = heuristic_evaluate_writing(req.title, req.content, req.category)
            resolved_level = _normalize_cefr(heuristic.get("cefr_level"))
    else:
        resolved_level = _normalize_cefr(req.level)

    desc = req.description or (req.content[:160] + "..." if len(req.content) > 160 else req.content)
    now = datetime.utcnow()

    if db_manager.is_connected_to_mongo:
        doc = Writing(
            title=req.title,
            category=req.category.lower(),
            topic=req.topic,
            level=resolved_level,
            status=req.status,
            visibility=req.visibility,
            author_id=author_id,
            author_name=author_name,
            description=desc,
            content=req.content,
            tags=req.tags or [req.category.capitalize()],
            word_count=word_count,
            reading_time_minutes=reading_time,
            is_sample=False,
            created_at=now,
            updated_at=now,
            ai_evaluation=req.ai_evaluation,
        )
        await doc.insert()
        return _doc_to_out(doc)
    else:
        new_id = str(uuid.uuid4())
        item = {
            "id": new_id,
            "_id": new_id,
            "title": req.title,
            "category": req.category.lower(),
            "topic": req.topic,
            "level": resolved_level,
            "status": req.status,
            "visibility": req.visibility,
            "author_id": author_id,
            "author_name": author_name,
            "description": desc,
            "content": req.content,
            "tags": req.tags or [req.category.capitalize()],
            "word_count": word_count,
            "reading_time_minutes": reading_time,
            "is_sample": False,
            "created_at": now.isoformat(),
            "updated_at": now.isoformat(),
            "ai_evaluation": req.ai_evaluation,
        }
        db_manager._memory_store["writings"].insert(0, item)
        db_manager._save_embedded_store()
        return _dict_to_out(item)


@router.put("/{id}", response_model=WritingOut)
async def update_writing(id: str, req: WritingUpdate, current_user: Optional[dict] = Depends(get_current_user_optional)):
    now = datetime.utcnow()
    if db_manager.is_connected_to_mongo:
        if not _is_valid_object_id(id):
            raise HTTPException(status_code=404, detail="Writing not found.")
        doc = await Writing.get(id)
        if not doc:
            raise HTTPException(status_code=404, detail="Writing not found.")
        _check_ownership_permission(doc.author_id, current_user, "edit")

        if req.title is not None:
            doc.title = req.title
        if req.category is not None:
            doc.category = req.category.lower()
        if req.topic is not None:
            doc.topic = req.topic
        if req.status is not None:
            doc.status = req.status
        if req.visibility is not None:
            doc.visibility = req.visibility
        if req.content is not None:
            doc.content = req.content
            wc, rt = calculate_meta(req.content)
            doc.word_count = wc
            doc.reading_time_minutes = rt
        if req.description is not None:
            doc.description = req.description
        if req.tags is not None:
            doc.tags = req.tags
        if req.ai_evaluation is not None:
            doc.ai_evaluation = req.ai_evaluation

        if req.level is not None:
            if req.level.upper() == "AUTO":
                heuristic = heuristic_evaluate_writing(doc.title, doc.content, doc.category)
                doc.level = _normalize_cefr(heuristic.get("cefr_level"))
            else:
                doc.level = _normalize_cefr(req.level)

        doc.updated_at = now
        await doc.save()
        return _doc_to_out(doc)
    else:
        matched = None
        for w in db_manager._memory_store["writings"]:
            if str(w.get("id")) == id or str(w.get("_id")) == id:
                matched = w
                break
        if not matched:
            raise HTTPException(status_code=404, detail="Writing not found.")
        _check_ownership_permission(matched.get("author_id"), current_user, "edit")

        if req.title is not None:
            matched["title"] = req.title
        if req.category is not None:
            matched["category"] = req.category.lower()
        if req.topic is not None:
            matched["topic"] = req.topic
        if req.status is not None:
            matched["status"] = req.status
        if req.visibility is not None:
            matched["visibility"] = req.visibility
        if req.content is not None:
            matched["content"] = req.content
            wc, rt = calculate_meta(req.content)
            matched["word_count"] = wc
            matched["reading_time_minutes"] = rt
        if req.description is not None:
            matched["description"] = req.description
        if req.tags is not None:
            matched["tags"] = req.tags
        if req.ai_evaluation is not None:
            matched["ai_evaluation"] = req.ai_evaluation

        if req.level is not None:
            if req.level.upper() == "AUTO":
                heuristic = heuristic_evaluate_writing(
                    matched.get("title", "Untitled"),
                    matched.get("content", ""),
                    matched.get("category", "stories"),
                )
                matched["level"] = _normalize_cefr(heuristic.get("cefr_level"))
            else:
                matched["level"] = _normalize_cefr(req.level)

        matched["updated_at"] = now.isoformat()
        db_manager._save_embedded_store()
        return _dict_to_out(matched)


@router.delete("/{id}")
async def delete_writing(id: str, current_user: Optional[dict] = Depends(get_current_user_optional)):
    if db_manager.is_connected_to_mongo:
        if not _is_valid_object_id(id):
            raise HTTPException(status_code=404, detail="Writing not found.")
        doc = await Writing.get(id)
        if not doc:
            raise HTTPException(status_code=404, detail="Writing not found.")
        _check_ownership_permission(doc.author_id, current_user, "delete")
        await doc.delete()
        return {"success": True, "message": "Writing deleted successfully."}
    else:
        idx = -1
        for i, w in enumerate(db_manager._memory_store["writings"]):
            if str(w.get("id")) == id or str(w.get("_id")) == id:
                idx = i
                break
        if idx == -1:
            raise HTTPException(status_code=404, detail="Writing not found.")
        matched = db_manager._memory_store["writings"][idx]
        _check_ownership_permission(matched.get("author_id"), current_user, "delete")
        del db_manager._memory_store["writings"][idx]
        db_manager._save_embedded_store()
        return {"success": True, "message": "Writing deleted successfully."}
