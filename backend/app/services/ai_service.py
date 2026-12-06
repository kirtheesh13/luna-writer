import json
import logging
import re
from typing import Any, Dict, List, Optional, Tuple
import google.generativeai as genai

from backend.app.config import settings

logger = logging.getLogger("luna_writer.ai")

if settings.GEMINI_API_KEY:
    try:
        genai.configure(api_key=settings.GEMINI_API_KEY)
    except Exception as e:
        logger.warning(f"Failed to configure Gemini AI: {e}")

CEFR_LEVELS = ["Pre-A1", "A1", "A2", "B1", "B2", "C1", "C2"]

SINGULAR_CATEGORY = {
    "stories": "story",
    "articles": "article",
    "letters": "letter",
    "emails": "email",
}


def _singular_cat(category: str) -> str:
    return SINGULAR_CATEGORY.get((category or "stories").lower(), "piece")


def _extract_json(raw_text: str) -> Dict[str, Any]:
    text = (raw_text or "").strip()
    if text.startswith("```json"):
        text = text[7:]
    elif text.startswith("```"):
        text = text[3:]
    if text.endswith("```"):
        text = text[:-3]
    text = text.strip()
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", text, re.DOTALL)
        if match:
            return json.loads(match.group(0))
        raise


def _word_variants(word: str) -> set[str]:
    """Generate common English inflection forms for a vocabulary word."""
    w = word.strip().lower()
    if not w or " " in w:
        return {w} if w else set()
    variants = {w, w + "s", w + "es", w + "ed", w + "d", w + "ing", w + "ly", w + "er", w + "est", w + "ness"}
    if w.endswith("e") and len(w) > 3:
        stem = w[:-1]
        variants.update({stem + "ed", stem + "ing", stem + "er", stem + "est", stem + "y"})
    if w.endswith("y") and len(w) > 3:
        stem = w[:-1]
        variants.update({stem + "ies", stem + "ied", stem + "ily", stem + "ier", stem + "iest"})
    if w.endswith("ic") and len(w) > 3:
        variants.add(w + "ally")
    return variants


def _word_matches_text(saved_word: str, content: str) -> Optional[str]:
    """Return the matched word/phrase as written in content, or None if not found."""
    w = (saved_word or "").strip().lower()
    if not w or not content:
        return None
    if " " in w:
        m = re.search(r"\b" + re.escape(w) + r"\b", content, re.IGNORECASE)
        return m.group(0) if m else None
    variants = _word_variants(w)
    for m in re.finditer(r"\b[a-zA-Z']+\b", content):
        tok = m.group(0)
        if tok.lower() in variants:
            return tok
    return None


def _match_saved_vocabulary(
    content: str,
    saved_vocabularies: Optional[List[Dict[str, Any]]] = None,
) -> Tuple[List[Dict[str, Any]], List[Dict[str, Any]]]:
    """Partition user's saved vocabulary list into words used in content vs unused words."""
    used: List[Dict[str, Any]] = []
    unused: List[Dict[str, Any]] = []
    seen_used: set[str] = set()
    seen_unused: set[str] = set()

    for item in (saved_vocabularies or []):
        raw_word = (item.get("word") or "").strip()
        if not raw_word:
            continue
        key = raw_word.lower()
        matched_form = _word_matches_text(raw_word, content)
        entry = {
            "word": raw_word,
            "matched_form": matched_form,
            "definition": item.get("definition") or "Saved from your reading list",
            "source_title": item.get("source_title"),
        }
        if matched_form:
            if key not in seen_used:
                seen_used.add(key)
                used.append(entry)
        else:
            if key not in seen_unused:
                seen_unused.add(key)
                unused.append(entry)

    return used, unused[:4]


def _build_saved_vocab_summary(
    used: List[Dict[str, Any]],
    unused: List[Dict[str, Any]],
    total_saved: int,
) -> str:
    if total_saved == 0:
        return "You haven't saved any vocabulary words while reading yet. Click unfamiliar words in any Story, Article, Letter, or Email to build your Word Bank and track them in future write-ups."
    if used:
        names = ", ".join(
            f'"{u["word"]}"' + (f' (from "{u["source_title"]}")' if u.get("source_title") else "")
            for u in used[:5]
        )
        return f"Great lexical transfer! You actively reused {len(used)} saved vocabulary word{'s' if len(used) != 1 else ''} from your reading vault in this write-up: {names}."
    suggestions = ", ".join(f'"{u["word"]}"' for u in unused[:3])
    return (
        f"You have {total_saved} word{'s' if total_saved != 1 else ''} saved in your Vocabulary Bank, "
        f"but none of them appeared in this draft yet. Try weaving in saved words like {suggestions} to strengthen your vocabulary range."
    )


def heuristic_evaluate_writing(
    title: str,
    content: str,
    category: str,
    saved_vocabularies: Optional[List[Dict[str, Any]]] = None,
) -> Dict[str, Any]:
    """Heuristic assessment adhering to CEFR standards when Gemini is offline or fallback is needed."""
    words = re.findall(r"\b[a-zA-Z']+\b", content)
    word_count = len(words)
    sentences = [s.strip() for s in re.split(r"[.!?]+", content) if s.strip()]
    sentence_count = max(len(sentences), 1)

    unique_words = set(w.lower() for w in words)
    lexical_diversity = round((len(unique_words) / max(word_count, 1)) * 100, 1)
    avg_sentence_length = round(word_count / sentence_count, 1)

    # Level heuristic
    if word_count < 20 or lexical_diversity < 20:
        level = "Pre-A1"
        overall_score = 35
        can_publish = False
    elif word_count < 60:
        level = "A1"
        overall_score = 62
        can_publish = True
    elif word_count < 140:
        level = "A2"
        overall_score = 74
        can_publish = True
    elif word_count < 280:
        level = "B1"
        overall_score = 83
        can_publish = True
    elif word_count < 500:
        level = "B2"
        overall_score = 89
        can_publish = True
    else:
        level = "C1"
        overall_score = 94
        can_publish = True

    sophisticated_words = [
        w for w in unique_words
        if len(w) >= 7 and w not in {"because", "through", "another", "without", "between", "something"}
    ]
    vocab_gems = sophisticated_words[:5] if sophisticated_words else ["expressive", "journey", "deliberate"]

    sing_cat = _singular_cat(category)
    if can_publish:
        verdict_message = f"Congratulations! Your {sing_cat} meets the {level} standard and is eligible to be published to the community showcase!"
    else:
        verdict_message = "Sorry, your writing is not up to the mark yet, but you can save it in your private folder to keep practicing!"

    drawbacks: List[str] = []
    if word_count < 60:
        drawbacks.append(f"Brief length ({word_count} words) limits deeper character, reasoning, or contextual development.")
    if avg_sentence_length < 8:
        drawbacks.append(f"Short average sentence length ({avg_sentence_length} words) makes the rhythm feel choppy.")
    elif avg_sentence_length > 26:
        drawbacks.append(f"Long average sentence length ({avg_sentence_length} words) can strain clarity without tighter punctuation.")
    if lexical_diversity < 52:
        drawbacks.append(f"Repeated everyday phrasing lowers lexical diversity ({lexical_diversity}%); several words are reused frequently.")
    if len(drawbacks) < 2:
        drawbacks.append("Transitions between supporting ideas could be anchored with clearer signpost phrases and concrete imagery.")

    used_vocab, unused_vocab = _match_saved_vocabulary(content, saved_vocabularies)
    for item in used_vocab:
        src = f' from "{item["source_title"]}"' if item.get("source_title") else ""
        item["ai_comment"] = f'Effectively applied "{item["matched_form"]}" (learned{src}) in context.'

    total_saved = len(saved_vocabularies or [])
    return {
        "cefr_level": level,
        "score": overall_score,
        "can_publish": can_publish,
        "verdict_message": verdict_message,
        "word_count": word_count,
        "lexical_diversity": f"{lexical_diversity}%",
        "avg_sentence_length": avg_sentence_length,
        "strengths": [
            f"Good clarity in expressing ideas across {sentence_count} sentences.",
            f"Vibrant vocabulary variety ({lexical_diversity}% unique words).",
            f"Appropriate flow and structure for a {sing_cat}.",
        ],
        "drawbacks": drawbacks[:3],
        "vocabulary_gems": vocab_gems,
        "improvement_tips": [
            "Experiment with varied transition words (e.g., 'Furthermore', 'Consequently', 'On the other hand').",
            "Try replacing basic adjectives with evocative synonyms.",
            "Combine shorter sentences with relative clauses to enrich rhythm.",
        ],
        "saved_vocabularies_used": used_vocab,
        "saved_vocabularies_suggested": unused_vocab,
        "saved_vocabularies_total": total_saved,
        "saved_vocabularies_summary": _build_saved_vocab_summary(used_vocab, unused_vocab, total_saved),
    }


async def evaluate_writing_with_ai(
    title: str,
    content: str,
    category: str,
    saved_vocabularies: Optional[List[Dict[str, Any]]] = None,
) -> Dict[str, Any]:
    """Evaluate user writing using Gemini AI with drawbacks, saved-vocabulary transfer analysis, and heuristic fallback."""
    words = re.findall(r"\b[a-zA-Z']+\b", content)
    used_vocab, unused_vocab = _match_saved_vocabulary(content, saved_vocabularies)
    total_saved = len(saved_vocabularies or [])

    if len(words) < 15:
        for item in used_vocab:
            item["ai_comment"] = f'Matched "{item["matched_form"]}" from your saved vocabulary vault.'
        return {
            "cefr_level": "Pre-A1",
            "score": 30,
            "can_publish": False,
            "verdict_message": "Sorry, your writing is not up to the mark yet, but you can save it in your private folder to keep practicing!",
            "word_count": len(words),
            "lexical_diversity": "N/A",
            "avg_sentence_length": len(words),
            "strengths": ["You have made a beginning draft."],
            "drawbacks": [
                "The draft is too short (under 15 words) to demonstrate complete grammatical flow or cohesive development.",
                "Missing supporting details, transitions, and a clear opening/closing structure.",
            ],
            "vocabulary_gems": [],
            "improvement_tips": ["Add more details, descriptions, and complete sentences (aim for at least 30-50 words)."],
            "saved_vocabularies_used": used_vocab,
            "saved_vocabularies_suggested": unused_vocab,
            "saved_vocabularies_total": total_saved,
            "saved_vocabularies_summary": _build_saved_vocab_summary(used_vocab, unused_vocab, total_saved),
        }

    if not settings.GEMINI_API_KEY:
        return heuristic_evaluate_writing(title, content, category, saved_vocabularies)

    sing_cat = _singular_cat(category)
    if sing_cat == "email":
        format_focus = "For emails, specifically assess clarity of purpose, polite greeting and sign-off, tone appropriateness, and practical structure."
    elif sing_cat == "letter":
        format_focus = "For letters, specifically assess salutation/closing conventions, emotional or persuasive tone, and paragraph flow."
    elif sing_cat == "article":
        format_focus = "For articles, specifically assess thesis clarity, logical transitions, and evidence/reasoning."
    else:
        format_focus = "For stories, specifically assess setting, narrative arc, sensory language, and character engagement."

    used_context = (
        json.dumps(
            [{"word": u["word"], "used_as": u["matched_form"], "learned_from": u.get("source_title")} for u in used_vocab],
            ensure_ascii=False,
        )
        if used_vocab
        else "[]"
    )
    unused_context = (
        json.dumps(
            [{"word": u["word"], "learned_from": u.get("source_title")} for u in unused_vocab[:4]],
            ensure_ascii=False,
        )
        if unused_vocab
        else "[]"
    )

    prompt = f"""You are a master English writing tutor and CEFR examiner.
Analyze the following user-submitted {sing_cat} titled "{title}":

\"\"\"{content}\"\"\"

{format_focus}

Saved Vocabulary Transfer Context (words the user saved while reading previous write-ups on Luna Writer):
- Total words in user's Saved Vocabularies: {total_saved}
- Saved vocabulary words detected in THIS draft: {used_context}
- Unused saved vocabulary words from their vault: {unused_context}

Provide your evaluation in strict JSON format with these exact keys:
{{
  "cefr_level": "<one of: Pre-A1, A1, A2, B1, B2, C1, C2>",
  "score": <integer from 20 to 100>,
  "can_publish": <boolean, true ONLY IF cefr_level is A1 or higher and coherent; false otherwise>,
  "verdict_message": "<If can_publish is true, give a motivating congratulatory message. If can_publish is false, MUST output: 'Sorry, your writing is not up to the mark yet, but you can save it in your private folder to keep practicing!'>",
  "word_count": <number of words>,
  "lexical_diversity": "<percentage string e.g. '68%'>",
  "avg_sentence_length": <average words per sentence>,
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "drawbacks": ["<honest constructive drawback/weakness 1>", "<drawback 2>", "<drawback 3>"],
  "vocabulary_gems": ["<rich word 1>", "<rich word 2>", "<rich word 3>"],
  "improvement_tips": ["<practical actionable tip 1>", "<practical actionable tip 2>", "<practical actionable tip 3>"],
  "saved_vocabularies_summary": "<1-2 concise sentences explicitly mentioning the saved vocabulary words the writer used from reading previous write-ups and how well they fit — OR if none were used, kindly reminding them of 1-2 words from their saved vault to try using next>",
  "saved_vocabularies_comments": {{
    "<word>": "<brief praise or usage feedback on how they used this saved vocabulary word in their draft>"
  }}
}}
Return only valid JSON."""

    try:
        model = genai.GenerativeModel(settings.AI_MODEL_NAME)
        response = await model.generate_content_async(
            prompt,
            generation_config={"response_mime_type": "application/json", "temperature": 0.4},
        )
        data = _extract_json(response.text)

        # Ensure publish gate logic adheres strictly
        if data.get("cefr_level") in ["Pre-A1"] or data.get("score", 0) < 50:
            data["can_publish"] = False
            data["verdict_message"] = "Sorry, your writing is not up to the mark yet, but you can save it in your private folder to keep practicing!"
        elif data.get("cefr_level") in ["A1", "A2", "B1", "B2", "C1", "C2"]:
            data["can_publish"] = True

        # Guarantee drawbacks exist
        if not isinstance(data.get("drawbacks"), list) or not data.get("drawbacks"):
            data["drawbacks"] = heuristic_evaluate_writing(title, content, category, saved_vocabularies)["drawbacks"]

        # Attach authoritative DB-backed saved vocabulary details + Gemini's usage comments
        ai_comments = data.pop("saved_vocabularies_comments", None) or {}
        for item in used_vocab:
            w_key = item["word"].lower()
            matched_comment = ai_comments.get(item["word"]) or ai_comments.get(w_key)
            if not matched_comment:
                src = f' from "{item["source_title"]}"' if item.get("source_title") else ""
                matched_comment = f'Used "{item["matched_form"]}" cleanly in your writing (saved{src}).'
            item["ai_comment"] = matched_comment

        data["saved_vocabularies_used"] = used_vocab
        data["saved_vocabularies_suggested"] = unused_vocab
        data["saved_vocabularies_total"] = total_saved
        if not data.get("saved_vocabularies_summary"):
            data["saved_vocabularies_summary"] = _build_saved_vocab_summary(used_vocab, unused_vocab, total_saved)

        return data
    except Exception as e:
        logger.warning(f"Gemini API call failed, falling back to heuristic engine: {e}")
        return heuristic_evaluate_writing(title, content, category, saved_vocabularies)


async def generate_reading_highlights(title: str, content: str, category: str) -> Dict[str, Any]:
    """Generate in-depth story breakdown, CEFR level evaluation, highlights, drawbacks, and writer learning takeaways."""
    heuristic = heuristic_evaluate_writing(title, content, category)
    detected_cefr = heuristic.get("cefr_level", "B1")
    sing_cat = _singular_cat(category)

    fallback_response = {
        "title": title,
        "category": category,
        "cefr_level": detected_cefr,
        "cefr_explanation": f"Demonstrates {detected_cefr} proficiency with well-balanced sentence structures, nuanced vocabulary, and clear syntactic progression.",
        "breakdown": f"This well-crafted {sing_cat} effectively establishes tone, pacing, and clear communicative progression.",
        "highlights": [
            "Compelling opening that immediately engages the reader's curiosity.",
            "Thoughtful details that establish clarity and tone effectively.",
            "Well-balanced structure leading to a clear and memorable closing.",
        ],
        "drawbacks": [
            "Some transitions between middle paragraphs move quickly and could use richer bridging phrases.",
            f"Certain secondary details stay brief, leaving room to deepen imagery or reasoning in this {sing_cat}.",
            "Relies mostly on a single narrative pace without sharp contrast in sentence rhythm.",
        ],
        "learning_takeaways": [
            {"technique": "Purposeful Framing", "explanation": f"Notice how the opening sentences immediately establish the purpose and tone of this {sing_cat}."},
            {"technique": "Sentence Variety", "explanation": "Alternates between short, clear statements and flowing complex sentences to regulate pacing."},
            {"technique": "Precise Vocabulary", "explanation": "Selects accurate verbs and adjectives instead of relying on generic words like 'good' or 'nice'."},
        ],
        "key_vocabulary": [
            {"word": "ingenuity", "definition": "The quality of being clever, original, and inventive.", "sample": "Reflections of human ingenuity."},
            {"word": "inclement", "definition": "(Of weather) unpleasantly cold or wet.", "sample": "Inclement weather in the mountains."},
        ],
    }

    if not settings.GEMINI_API_KEY:
        return fallback_response

    prompt = f"""You are a master literary analyst and CEFR English language mentor.
Analyze this {sing_cat} titled "{title}":

\"\"\"{content}\"\"\"

Generate an inspiring reading breakdown, CEFR proficiency assessment, honest structural/stylistic drawbacks, and actionable learning guide for an aspiring writer.
Return ONLY valid JSON matching this schema:
{{
  "title": "{title}",
  "category": "{category}",
  "cefr_level": "<One of: A1, A2, B1, B2, C1, C2>",
  "cefr_explanation": "<A concise 1-2 sentence explanation of why this piece represents this CEFR level based on grammar complexity and vocabulary>",
  "breakdown": "<A 2-3 sentence overview of why this piece is effective and its core theme>",
  "highlights": [
    "<Engaging structural or stylistic highlight 1>",
    "<Tone or vocabulary highlight 2>",
    "<Closing or clarity highlight 3>"
  ],
  "drawbacks": [
    "<Constructive drawback/weakness 1 (e.g., pacing, predictability, limited sensory range, abrupt transition, or missed nuance)>",
    "<Constructive drawback/weakness 2>",
    "<Constructive drawback/weakness 3>"
  ],
  "learning_takeaways": [
    {{"technique": "<Name of writing technique>", "explanation": "<How the reader can apply this technique to their own writing>"}},
    {{"technique": "<Name of writing technique>", "explanation": "<How the reader can apply this technique to their own writing>"}},
    {{"technique": "<Name of writing technique>", "explanation": "<How the reader can apply this technique to their own writing>"}}
  ],
  "key_vocabulary": [
    {{"word": "<Notable word from text>", "definition": "<Clear definition>", "sample": "<How it was used in the piece>"}},
    {{"word": "<Notable word from text>", "definition": "<Clear definition>", "sample": "<How it was used in the piece>"}},
    {{"word": "<Notable word from text>", "definition": "<Clear definition>", "sample": "<How it was used in the piece>"}}
  ]
}}"""

    try:
        model = genai.GenerativeModel(settings.AI_MODEL_NAME)
        response = await model.generate_content_async(
            prompt,
            generation_config={"response_mime_type": "application/json", "temperature": 0.4},
        )
        data = _extract_json(response.text)
        if not data.get("cefr_level"):
            data["cefr_level"] = detected_cefr
        if not data.get("cefr_explanation"):
            data["cefr_explanation"] = f"Text is classified at CEFR {data['cefr_level']} level based on lexical diversity and syntactic range."
        if not isinstance(data.get("drawbacks"), list) or not data.get("drawbacks"):
            data["drawbacks"] = fallback_response["drawbacks"]
        return data
    except Exception as e:
        logger.warning(f"Gemini API highlight call failed, using fallback: {e}")
        return fallback_response
