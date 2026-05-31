"""
RAG Pipeline: AI Citizen Copilot (clean production version)
"""

import json
from typing import Dict, Any, List

from backend.embeddings import embed_text
from backend.vector_store import query_schemes
from backend.intent_detector import detect_language, detect_intent, extract_profile
from backend.decision_engine import rank_schemes
from backend.llm_client import get_llm_client


LANGUAGE_NAMES = {
    "hi": "Hindi",
    "en": "English",
    "bn": "Bengali",
    "te": "Telugu",
    "ta": "Tamil",
    "mr": "Marathi",
    "gu": "Gujarati",
    "kn": "Kannada",
    "ml": "Malayalam",
    "pa": "Punjabi",
    "or": "Odia",
    "as": "Assamese",
    "ur": "Urdu",
}


# ----------------------------
# PROFILE ENRICHMENT (IMPORTANT)
# ----------------------------
def _enrich_profile(profile: Dict[str, Any], query: str):
    q = query.lower()

    if "assam" in q:
        profile["state"] = "AS"

    if "student" in q:
        profile["priority_category"] = "education"

    if any(x in q for x in ["poor", "bpl", "low income"]):
        profile["income_category"] = "BPL"

    return profile


# ----------------------------
# FILTERING LAYER (IMPORTANT)
# ----------------------------
def _smart_filter(chunks: List[Dict[str, Any]], profile: Dict[str, Any]):
    occupation = profile.get("occupation", "").lower()
    priority = profile.get("priority_category", "")

    filtered = []

    for c in chunks:
        meta = c.get("metadata", {})
        category = meta.get("category", "").lower()

        # STUDENT MODE
        if occupation == "student" or priority == "education":
            if category in ["education", "scholarship", "student"]:
                filtered.append(c)
                continue

            if category == "healthcare":
                filtered.append(c)
                continue

            continue

        filtered.append(c)

    return filtered if filtered else chunks


# ----------------------------
# SYSTEM PROMPT
# ----------------------------
def _build_system_prompt(language: str, intent: str):
    lang = LANGUAGE_NAMES.get(language, "English")

    base = f"""
You are AI Citizen Copilot.

RULES:
- Respond ONLY in {lang}
- Use simple language
- Use only provided schemes
- Do NOT hallucinate
"""

    if intent == "RECOMMENDATION":
        base += "\nExplain eligibility, benefits, and why scheme fits user."

    elif intent == "APPLICATION_HELP":
        base += "\nProvide steps and documents clearly."

    return base.strip()


# ----------------------------
# USER PROMPT
# ----------------------------
def _build_user_prompt(query, intent, profile, schemes, language):

    lang = LANGUAGE_NAMES.get(language, "English")

    profile_str = json.dumps(profile, indent=2, ensure_ascii=False)

    scheme_text = ""

    for i, s in enumerate(schemes, 1):
        scheme_text += f"""
Scheme {i}
Name: {s.get('name')}
Category: {s.get('category')}
Score: {s.get('confidence_score')}
Benefits: {', '.join(s.get('benefits', [])[:3])}
Apply: {s.get('apply_url')}
"""

    return f"""
QUERY:
{query}

INTENT:
{intent}

PROFILE:
{profile_str}

SCHEMES:
{scheme_text if scheme_text else "No schemes found"}

Respond in {lang}.
"""


# ----------------------------
# MAIN PIPELINE
# ----------------------------
def run_rag_pipeline(query: str, user_profile: Dict[str, Any] = None):

    user_profile = user_profile or {}

    # 1. NLP
    language = detect_language(query)
    intent = detect_intent(query)

    # 2. PROFILE
    extracted = extract_profile(query)
    profile = {**extracted, **user_profile}
    profile = _enrich_profile(profile, query)

    # 3. RETRIEVAL
    embedding = embed_text(query)
    chunks = query_schemes(embedding, n_results=15)

    # 4. FILTER
    chunks = _smart_filter(chunks, profile)

    # 5. RANK
    top_schemes = rank_schemes(chunks, profile, top_k=3)

    # 6. LLM
    llm = get_llm_client()

    system_prompt = _build_system_prompt(language, intent)
    user_prompt = _build_user_prompt(query, intent, profile, top_schemes, language)

    response = llm.generate(system_prompt, user_prompt, language)

    return {
        "response": response,
        "schemes": top_schemes,
        "intent": intent,
        "language": language,
        "profile": profile,
    }