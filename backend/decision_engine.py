"""
Decision Engine: scoring + ranking
"""

import json
from typing import List, Dict, Any


def _eligibility_score(elig, profile):

    score = 60

    user_state = profile.get("state", "").lower()
    scheme_state = elig.get("state", "").lower()

    # STATE BOOST (IMPORTANT FIX)
    if user_state and scheme_state and user_state == scheme_state:
        score += 20

    if profile.get("occupation") == "student":
        if "education" in elig.get("category", []):
            score += 20

    return max(0, min(100, score))


def _relevance(distance):
    return max(0, 100 - distance * 50)


def score_scheme(chunk, profile):

    meta = chunk.get("metadata", {})

    try:
        elig = json.loads(meta.get("eligibility_raw", "{}"))
    except:
        elig = {}

    e = _eligibility_score(elig, profile)
    r = _relevance(chunk.get("distance", 1))

    b = float(meta.get("benefit_score", 50))
    u = float(meta.get("urgency_score", 50))

    confidence = (0.35 * e) + (0.30 * r) + (0.20 * b) + (0.15 * u)

    return {
        "scheme_id": meta.get("scheme_id", ""),
        "name": meta.get("name", ""),
        "category": meta.get("category", ""),
        "apply_url": meta.get("apply_url", ""),
        "benefits": meta.get("benefits_raw", "").split("; "),
        "documents": meta.get("documents_raw", "").split("; "),
        "eligibility_score": round(e, 1),
        "relevance_score": round(r, 1),
        "benefit_score": b,
        "urgency_score": u,
        "confidence_score": round(confidence, 1),
    }


def rank_schemes(chunks, profile, top_k=3):

    scored = [score_scheme(c, profile) for c in chunks]

    best = {}

    for s in scored:
        sid = s["scheme_id"]
        if sid not in best or s["confidence_score"] > best[sid]["confidence_score"]:
            best[sid] = s

    return sorted(best.values(), key=lambda x: x["confidence_score"], reverse=True)[:top_k]