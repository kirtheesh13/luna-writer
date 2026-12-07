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


class ConversationAIUnavailableError(Exception):
    """Raised when live Gemini AI review for a conversation cannot be completed safely."""


ALLOWED_DIALOGUE_CEFR = {"A1", "A2", "B1", "B2", "C1", "C2"}
LEARNING_ESTIMATE_DISCLAIMER = (
    "Learning estimate only based on dialogue evidence—this is not an official CEFR certification or exam score."
)


def term_appears_in_dialogue(term: str, dialogue_body: str) -> bool:
    """Return True only when the exact word or phrase appears inside the dialogue turns."""
    cleaned = (term or "").strip()
    if not cleaned or not dialogue_body:
        return False
    pattern = r"(?<!\w)" + re.escape(cleaned) + r"(?!\w)"
    return bool(re.search(pattern, dialogue_body, re.IGNORECASE))


def filter_dialogue_vocabularies(
    raw_items: Any,
    dialogue_body: str,
) -> List[Dict[str, Any]]:
    """Keep only valid, non-duplicate vocabulary terms grounded verbatim in the dialogue."""
    if not isinstance(raw_items, list):
        return []

    filtered: List[Dict[str, Any]] = []
    seen: set[str] = set()
    for item in raw_items:
        if not isinstance(item, dict):
            continue
        term = str(item.get("term") or item.get("word") or "").strip()
        if not term or len(term) > 60:
            continue
        key = term.lower()
        if key in seen:
            continue
        if not term_appears_in_dialogue(term, dialogue_body):
            continue

        meaning = str(item.get("meaning_in_context") or item.get("definition") or "").strip()
        if not meaning:
            continue

        raw_lvl = str(item.get("cefr_level") or "").strip().upper()
        cefr_level = raw_lvl if raw_lvl in ALLOWED_DIALOGUE_CEFR else None
        example_turn = str(item.get("example_turn") or item.get("sample") or "").strip() or None

        seen.add(key)
        filtered.append({
            "term": term,
            "meaning_in_context": meaning,
            "cefr_level": cefr_level,
            "example_turn": example_turn,
        })

    return filtered[:8]


async def generate_conversation_review(
    title: str,
    main_topic: str,
    speakers: List[str],
    turns: List[Dict[str, str]],
) -> Dict[str, Any]:
    """Generate a live Gemini AI review of a conversation without fabricating AI responses on failure."""
    if not settings.GEMINI_API_KEY:
        raise ConversationAIUnavailableError(
            "Live AI review is unavailable right now because no AI API key is configured on the server."
        )

    dialogue_lines = [
        f"{t.get('speaker', 'Speaker')}: {t.get('text', '')}".strip()
        for t in turns
        if (t.get("text") or "").strip()
    ]
    dialogue_body = " ".join((t.get("text") or "").strip() for t in turns)
    word_count = len(re.findall(r"\b[a-zA-Z']+\b", dialogue_body))

    if len(dialogue_lines) < 2 or word_count < 15:
        return {
            "cefr_review": {
                "estimated_level": "Uncertain",
                "confidence": "limited",
                "explanation": (
                    "The dialogue is too brief to support a reliable CEFR estimate across grammar, "
                    "vocabulary range, and conversational flow."
                ),
                "disclaimer": LEARNING_ESTIMATE_DISCLAIMER,
            },
            "pros": ["Includes a direct exchange between speakers."],
            "cons": [
                "Needs several more connected turns, follow-up questions, and topic development to evaluate fluency cleanly."
            ],
            "good_vocabularies": [],
            "vocabulary_note": "Too little dialogue text is available to extract standout vocabulary items.",
        }

    transcript_block = "\n".join(dialogue_lines)
    speakers_label = ", ".join(speakers) if speakers else "the speakers"

    prompt = f"""You are a supportive English conversation coach and applied CEFR evaluator.
Evaluate this curated conversation titled "{title}" between {speakers_label}.
Stated Main Topic: "{main_topic}"

Dialogue Transcript:
\"\"\"
{transcript_block}
\"\"\"

Instructions:
1. CEFR Review: Estimate the overall CEFR level (one of: A1, A2, B1, B2, C1, C2 — OR "Uncertain" if evidence is truly insufficient). Cite specific evidence from vocabulary, grammar structures, sentence complexity, and conversational turn-taking. State clearly in "disclaimer" that this is a learning estimate, NOT an official CEFR certification or exam score.
2. Pros: Highlight 2-4 concrete strengths in how speakers make the exchange lively and stay centered on "{main_topic}" (natural reactions, follow-up questions building on the previous reply, balanced turns, graceful returns after brief subtopics).
3. Cons: Give 1-3 specific, honest, constructive improvement ideas (e.g., building more directly on a partner's remark, inviting another view, or smoothing a transition back to the main topic). Do NOT invent faults; if the dialogue has no significant flaws, state so briefly and offer one small optional refinement.
4. Good Vocabularies: Pick 3-6 genuinely useful words or natural conversational phrases that LITERALLY APPEAR VERBATIM inside the Dialogue Transcript above. Do NOT include any word or phrase absent from the transcript. If few or no noteworthy expressions appear, return an empty list or only verified terms and explain briefly in "vocabulary_note". Only provide "cefr_level" (A1-C2) when reliably determinable; otherwise use null.

Return ONLY valid JSON matching this exact structure:
{{
  "cefr_review": {{
    "estimated_level": "<A1|A2|B1|B2|C1|C2|Uncertain>",
    "confidence": "<high|moderate|limited>",
    "explanation": "<2-3 sentence evidence-backed explanation covering vocabulary, grammar, sentence complexity, and conversational flow>",
    "disclaimer": "{LEARNING_ESTIMATE_DISCLAIMER}"
  }},
  "pros": ["<strength 1>", "<strength 2>"],
  "cons": ["<constructive point or minor optional refinement>"],
  "good_vocabularies": [
    {{
      "term": "<exact word or phrase from transcript>",
      "meaning_in_context": "<short meaning in this conversation>",
      "cefr_level": "<A1|A2|B1|B2|C1|C2 or null>",
      "example_turn": "<Speaker line where it appears>"
    }}
  ],
  "vocabulary_note": "<Optional note if few useful terms appear, else empty string>"
}}"""

    try:
        model = genai.GenerativeModel(settings.AI_MODEL_NAME)
        response = await model.generate_content_async(
            prompt,
            generation_config={"response_mime_type": "application/json", "temperature": 0.35},
        )
        raw_data = _extract_json(response.text)
    except Exception as e:
        logger.warning(f"Gemini conversation review failed: {type(e).__name__}: {e}")
        raise ConversationAIUnavailableError(
            "Live AI Consulted Review is temporarily unavailable (service error or rate limit reached). Please try again shortly."
        )

    cefr_raw = raw_data.get("cefr_review") if isinstance(raw_data.get("cefr_review"), dict) else {}
    est_lvl = str(cefr_raw.get("estimated_level") or "Uncertain").strip()
    if est_lvl.upper() in ALLOWED_DIALOGUE_CEFR:
        est_lvl = est_lvl.upper()
    else:
        est_lvl = "Uncertain"

    conf = str(cefr_raw.get("confidence") or "moderate").strip().lower()
    if conf not in {"high", "moderate", "limited"}:
        conf = "limited" if est_lvl == "Uncertain" else "moderate"

    explanation = str(cefr_raw.get("explanation") or "").strip()
    if not explanation:
        explanation = (
            "Limited conversational evidence was returned; review speaker phrasing and turn complexity directly in the transcript."
        )

    disclaimer = str(cefr_raw.get("disclaimer") or "").strip()
    if "not an official" not in disclaimer.lower():
        disclaimer = LEARNING_ESTIMATE_DISCLAIMER

    pros = [str(p).strip() for p in (raw_data.get("pros") or []) if str(p).strip()][:5]
    cons = [str(c).strip() for c in (raw_data.get("cons") or []) if str(c).strip()][:4]
    if not pros:
        pros = ["Speakers respond directly to one another while staying oriented around the main topic."]
    if not cons:
        cons = ["No significant conversational gaps noted; speakers could also ask one more reflective follow-up question."]

    verified_vocab = filter_dialogue_vocabularies(raw_data.get("good_vocabularies"), dialogue_body)
    vocab_note = str(raw_data.get("vocabulary_note") or "").strip()
    if not verified_vocab and not vocab_note:
        vocab_note = (
            "No standout vocabulary items from the transcript met the highlight criteria for this dialogue."
        )

    return {
        "cefr_review": {
            "estimated_level": est_lvl,
            "confidence": conf,
            "explanation": explanation,
            "disclaimer": disclaimer,
        },
        "pros": pros,
        "cons": cons,
        "good_vocabularies": verified_vocab,
        "vocabulary_note": vocab_note or None,
    }
