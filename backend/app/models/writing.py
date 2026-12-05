from datetime import datetime
from typing import Any, Dict, List, Optional
from beanie import Document
from pydantic import BaseModel, Field

class Writing(Document):
    title: str
    category: str = "stories"  # stories, articles, letters, emails
    topic: str = "General"
    level: str = "B1"          # A1, A2, B1, B2, C1, C2
    status: str = "published"  # draft, published
    visibility: str = "public" # public, private
    author_id: Optional[str] = None
    author_name: str = "Anonymous Writer"
    description: str = ""
    content: str = ""
    tags: List[str] = Field(default_factory=list)
    word_count: int = 0
    reading_time_minutes: int = 1
    is_sample: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    ai_evaluation: Optional[Dict[str, Any]] = None

    class Settings:
        name = "writings"

class WritingCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    category: str = "stories"
    topic: str = "General"
    level: Optional[str] = None
    status: str = "draft"
    visibility: str = "private"
    content: str = Field(..., min_length=5)
    description: Optional[str] = ""
    tags: Optional[List[str]] = Field(default_factory=list)
    ai_evaluation: Optional[Dict[str, Any]] = None

class WritingUpdate(BaseModel):
    title: Optional[str] = None
    category: Optional[str] = None
    topic: Optional[str] = None
    level: Optional[str] = None
    status: Optional[str] = None
    visibility: Optional[str] = None
    content: Optional[str] = None
    description: Optional[str] = None
    tags: Optional[List[str]] = None
    ai_evaluation: Optional[Dict[str, Any]] = None

class WritingOut(BaseModel):
    id: str
    title: str
    category: str
    topic: str
    level: str
    status: str
    visibility: str
    author_id: Optional[str] = None
    author_name: str = "Anonymous Writer"
    description: Optional[str] = ""
    content: str
    tags: List[str] = Field(default_factory=list)
    word_count: int = 0
    reading_time_minutes: int = 1
    is_sample: bool = False
    created_at: datetime
    updated_at: datetime
    ai_evaluation: Optional[Dict[str, Any]] = None

class WritingListResponse(BaseModel):
    items: List[WritingOut]
    total: int
    category: Optional[str] = None

class WeeklyMetricOut(BaseModel):
    week_label: str
    date_range: str
    write_up_count: int
    avg_cefr_rank: Optional[float] = None
    avg_cefr_level: Optional[str] = None
    highest_cefr_level: Optional[str] = None
    avg_score: Optional[int] = None
    total_words: int

class TimelinePointOut(BaseModel):
    id: str
    title: str
    category: str
    cefr_level: str
    cefr_rank: int
    score: int
    word_count: int
    status: str
    visibility: str
    date_label: str
    created_at: datetime

class CategoryProgressOut(BaseModel):
    category: str
    count: int
    best_cefr_level: Optional[str] = None
    latest_cefr_level: Optional[str] = None
    total_words: int

class WeeklyImprovementOut(BaseModel):
    total_write_ups: int
    this_week_count: int
    last_week_count: int
    weekly_count_change: int
    needs_reminder: bool
    reminder_title: str
    reminder_message: str
    weekly_goal: int = 2
    current_cefr_level: Optional[str] = None
    highest_cefr_level: Optional[str] = None
    previous_cefr_level: Optional[str] = None
    cefr_level_change: int = 0
    improvement_summary: str
    current_avg_score: Optional[int] = None
    score_change: Optional[int] = None
    total_words_written: int = 0
    this_week_words: int = 0
    weekly_breakdown: List[WeeklyMetricOut]
    timeline: List[TimelinePointOut]
    category_breakdown: List[CategoryProgressOut]
    next_step_tips: List[str]
