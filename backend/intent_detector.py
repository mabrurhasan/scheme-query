"""
Intent detection, user profile extraction, and language detection.
"""

import re
from typing import Dict, Any
from langdetect import detect, LangDetectException


# ── Language Detection ────────────────────────────────────────────────────────

def detect_language(text: str) -> str:
    """
    Detect language of user text.
    Returns ISO 639-1 code (e.g., 'hi', 'en', 'bn', 'te').
    Defaults to 'en' on failure.
    """
    try:
        lang = detect(text)
        return lang
    except LangDetectException:
        return "en"


# ── Intent Detection ──────────────────────────────────────────────────────────

RECOMMENDATION_KEYWORDS = [
    "कौन सी योजना", "कौन से", "suggest", "recommend", "which scheme", "best scheme",
    "eligible", "योग्य", "पात्र", "कौन सा", "कौन-सा", "बताओ", "बताएं",
    "help me find", "मुझे बताइए", "मेरे लिए", "for me", "what schemes",
    "show me", "find scheme"
]

APPLICATION_KEYWORDS = [
    "apply", "how to apply", "application", "register", "enrollment", "form",
    "आवेदन", "पंजीकरण", "कैसे करें", "apply karna", "documents needed",
    "documents required", "कागजात", "दस्तावेज", "step", "process", "procedure"
]


def detect_intent(query: str) -> str:
    """
    Classify query into:
      - RECOMMENDATION: user wants scheme suggestions
      - APPLICATION_HELP: user wants to know how to apply
      - INFORMATION: general information query
    """
    q_lower = query.lower()

    for kw in APPLICATION_KEYWORDS:
        if kw in q_lower:
            return "APPLICATION_HELP"

    for kw in RECOMMENDATION_KEYWORDS:
        if kw in q_lower:
            return "RECOMMENDATION"

    # Heuristic: if query mentions personal details → likely recommendation
    personal_signals = ["मैं", "मेरा", "मेरी", "मेरे", "i am", "i'm", "my", "हमारा", "हमारी"]
    if any(s in q_lower for s in personal_signals):
        return "RECOMMENDATION"

    return "INFORMATION"


# ── Profile Extraction ────────────────────────────────────────────────────────

def extract_profile(query: str) -> Dict[str, Any]:
    """
    Extract user profile from natural language query.
    Returns dict with age, gender, state, occupation, income, category, disability.
    """
    profile: Dict[str, Any] = {}
    q_lower = query.lower()

    # Age extraction
    age_patterns = [
        r'\b(\d{1,2})\s*(?:years?\s*old|साल|वर्ष)',
        r'\bage[d]?\s*(\d{1,2})\b',
        r'\b(\d{1,2})\s*yr\b'
    ]
    for pat in age_patterns:
        m = re.search(pat, q_lower)
        if m:
            profile["age"] = int(m.group(1))
            break

    # Gender extraction
    male_kw = ["male", "man", "boy", "पुरुष", "आदमी", "लड़का", "he ", "husband"]
    female_kw = ["female", "woman", "girl", "महिला", "औरत", "लड़की", "she ", "wife", "mother", "माँ", "बेटी"]
    if any(k in q_lower for k in female_kw):
        profile["gender"] = "female"
    elif any(k in q_lower for k in male_kw):
        profile["gender"] = "male"

    # Occupation extraction
    occupation_map = {
        "farmer": ["farmer", "farming", "agriculture", "kisan", "किसान", "खेती", "कृषि"],
        "student": ["student", "studying", "school", "college", "university", "छात्र", "पढ़ाई"],
        "daily_wage": ["daily wage", "labour", "labor", "labourer", "मजदूर", "श्रमिक", "दिहाड़ी"],
        "street_vendor": ["street vendor", "hawker", "thela", "rehri", "फेरीवाला", "ठेला"],
        "small_business": ["business", "shop", "shopkeeper", "व्यापार", "दुकान"],
        "self_employed": ["self employed", "freelance", "स्वरोजगार"],
        "unemployed": ["unemployed", "no job", "बेरोजगार", "नौकरी नहीं"],
        "government_employee": ["government job", "sarkari", "सरकारी नौकरी"],
    }
    for occ, keywords in occupation_map.items():
        if any(k in q_lower for k in keywords):
            profile["occupation"] = occ
            break

    # Income extraction
    income_patterns = [
        (r'income.*?(\d[\d,]+)', "income_value"),
        (r'earn.*?(\d[\d,]+)', "income_value"),
        (r'salary.*?(\d[\d,]+)', "income_value"),
        (r'(\d[\d,]+).*?(?:per month|monthly|महीना|माह)', "income_value"),
    ]
    for pat, _ in income_patterns:
        m = re.search(pat, q_lower)
        if m:
            val_str = m.group(1).replace(",", "")
            try:
                val = int(val_str)
                if val < 50000:  # treat as monthly
                    profile["monthly_income"] = val
                else:
                    profile["annual_income"] = val
            except ValueError:
                pass
            break

    if "bpl" in q_lower or "below poverty" in q_lower or "गरीब" in q_lower or "गरीबी रेखा" in q_lower:
        profile["income_category"] = "BPL"

    # State extraction
    states = {
        "uttar pradesh": "UP", "up": "UP", "उत्तर प्रदेश": "UP",
        "maharashtra": "MH", "महाराष्ट्र": "MH",
        "bihar": "BR", "बिहार": "BR",
        "rajasthan": "RJ", "राजस्थान": "RJ",
        "madhya pradesh": "MP", "mp": "MP", "मध्य प्रदेश": "MP",
        "west bengal": "WB", "bengal": "WB", "बंगाल": "WB",
        "tamil nadu": "TN", "तमिलनाडु": "TN",
        "karnataka": "KA", "कर्नाटक": "KA",
        "gujarat": "GJ", "गुजरात": "GJ",
        "punjab": "PB", "पंजाब": "PB",
        "haryana": "HR", "हरियाणा": "HR",
        "odisha": "OD", "ओडिशा": "OD",
        "jharkhand": "JH", "झारखंड": "JH",
        "assam": "AS", "असम": "AS",
        "kerala": "KL", "केरल": "KL",
        "andhra pradesh": "AP", "आंध्र प्रदेश": "AP",
        "telangana": "TS", "तेलंगाना": "TS",
        "chhattisgarh": "CG", "छत्तीसगढ़": "CG",
        "uttarakhand": "UK", "उत्तराखंड": "UK",
        "himachal pradesh": "HP", "हिमाचल प्रदेश": "HP",
    }
    for state_name, code in states.items():
        if state_name in q_lower:
            profile["state"] = code
            break

    # Caste/category
    if any(k in q_lower for k in ["sc", "scheduled caste", "dalit", "अनुसूचित जाति"]):
        profile["category"] = "SC"
    elif any(k in q_lower for k in ["st", "scheduled tribe", "adivasi", "tribal", "आदिवासी", "अनुसूचित जनजाति"]):
        profile["category"] = "ST"
    elif any(k in q_lower for k in ["obc", "other backward", "पिछड़ा"]):
        profile["category"] = "OBC"

    # Disability
    if any(k in q_lower for k in ["disabled", "disability", "divyang", "handicap", "दिव्यांग", "विकलांग", "अपंग"]):
        profile["disability"] = True

    # Area (rural/urban)
    if any(k in q_lower for k in ["rural", "village", "gram", "गाँव", "ग्रामीण"]):
        profile["area"] = "rural"
    elif any(k in q_lower for k in ["urban", "city", "town", "शहर", "नगर"]):
        profile["area"] = "urban"

    return profile
