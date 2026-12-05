import asyncio
import json
import logging
import os
import re
import uuid
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, List, Optional

import certifi
from beanie import init_beanie
from pymongo import AsyncMongoClient
from pymongo.errors import ServerSelectionTimeoutError

from backend.app.config import settings
from backend.app.models.user import User
from backend.app.models.writing import Writing
from backend.app.models.reading import ReadingActivity
from backend.app.models.vocabulary import VocabularyWord
from backend.app.services.seed_data import get_sample_writings

logger = logging.getLogger("luna_writer.database")

DB_FILE = settings.DATA_DIR / "luna_embedded_db.json"


def _mask_mongo_uri(uri: str) -> str:
    """Mask embedded credentials before writing MongoDB URIs to logs."""
    return re.sub(r"://([^:@/]+):([^@/]+)@", r"://\1:***@", uri or "")


class DatabaseManager:
    def __init__(self):
        self.is_connected_to_mongo: bool = False
        self.client: Optional[AsyncMongoClient] = None
        self._memory_store: Dict[str, List[Dict[str, Any]]] = {
            "users": [],
            "writings": [],
            "reading_activities": [],
            "vocabulary_words": []
        }

    def _load_embedded_store(self):
        if DB_FILE.exists():
            try:
                with open(DB_FILE, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    self._memory_store = {
                        "users": data.get("users", []),
                        "writings": data.get("writings", []),
                        "reading_activities": data.get("reading_activities", []),
                        "vocabulary_words": data.get("vocabulary_words", [])
                    }
                    logger.info(f"Loaded {len(self._memory_store['writings'])} writings from embedded storage.")
            except Exception as e:
                logger.warning(f"Error loading embedded store: {e}")
        
        # If writings are empty, seed them
        if not self._memory_store["writings"]:
            samples = get_sample_writings()
            for s in samples:
                doc = s.copy()
                doc["_id"] = doc.get("id") or str(uuid.uuid4())
                doc["id"] = doc["_id"]
                if isinstance(doc.get("created_at"), datetime):
                    doc["created_at"] = doc["created_at"].isoformat()
                if isinstance(doc.get("updated_at"), datetime):
                    doc["updated_at"] = doc["updated_at"].isoformat()
                self._memory_store["writings"].append(doc)
            self._save_embedded_store()
            logger.info(f"Seeded {len(samples)} writings to embedded store.")

    def _save_embedded_store(self):
        try:
            with open(DB_FILE, "w", encoding="utf-8") as f:
                json.dump(self._memory_store, f, indent=2, default=str)
        except Exception as e:
            logger.error(f"Error saving embedded store: {e}")

    async def connect(self):
        """Initialize MongoDB with Beanie & AsyncMongoClient. Fallback to embedded persistence if unreachable."""
        try:
            uri = (settings.MONGODB_URI or "").strip()
            if not uri:
                raise ValueError("MONGODB_URI is empty.")

            is_local = ("localhost" in uri) or ("127.0.0.1" in uri)
            timeout_ms = 2000 if is_local else 10000
            masked_uri = _mask_mongo_uri(uri)

            logger.info(f"Connecting to MongoDB at {masked_uri} using PyMongo AsyncMongoClient...")
            client_kwargs: Dict[str, Any] = {
                "serverSelectionTimeoutMS": timeout_ms,
                "connectTimeoutMS": timeout_ms,
            }
            if uri.startswith("mongodb+srv://") or "tls=true" in uri.lower() or "ssl=true" in uri.lower():
                client_kwargs["tlsCAFile"] = certifi.where()

            self.client = AsyncMongoClient(uri, **client_kwargs)
            
            # Ping database to confirm live connection
            await self.client.admin.command('ping')
            
            # Initialize Beanie with document models
            await init_beanie(
                database=self.client[settings.MONGODB_DB_NAME],
                document_models=[User, Writing, ReadingActivity, VocabularyWord]
            )
            self.is_connected_to_mongo = True
            logger.info("Successfully connected to live MongoDB with Beanie ODM!")
            
            # Seed missing community writings if needed
            existing_titles = {w.title for w in await Writing.find(Writing.author_id == None).to_list()}
            inserted = 0
            for s in get_sample_writings():
                if s["title"] not in existing_titles:
                    doc_data = s.copy()
                    doc_data.pop("id", None)
                    doc_data["description"] = doc_data.get("description") or ""
                    await Writing(**doc_data).insert()
                    inserted += 1
            if inserted > 0:
                logger.info(f"Seeded {inserted} writings into live MongoDB.")

        except (ServerSelectionTimeoutError, Exception) as e:
            logger.warning(f"Could not connect to live MongoDB daemon ({type(e).__name__}: {e}). Running in resilient persistent embedded mode.")
            self.is_connected_to_mongo = False
            self._load_embedded_store()

    async def disconnect(self):
        if self.client:
            await self.client.close()

db_manager = DatabaseManager()
