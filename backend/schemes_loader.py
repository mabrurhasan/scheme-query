"""
Loads master_schemes.json and chunks each scheme into overlapping text blocks
for ingestion into ChromaDB.
"""

import json
import os
from typing import List, Dict, Any
from backend.embeddings import embed_batch

SCHEMES_PATH = os.path.join(os.path.dirname(__file__), "data", "schemes", "master_schemes.json")


def load_schemes() -> List[Dict[str, Any]]:
    """Load raw schemes from JSON file."""
    with open(SCHEMES_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def _chunk_scheme(scheme: Dict[str, Any]) -> List[Dict[str, Any]]:
    """
    Produce 3 overlapping text chunks per scheme:
      Chunk 1: name + description + category
      Chunk 2: eligibility details + keywords
      Chunk 3: benefits + documents + apply URL
    """
    sid = scheme["id"]
    name = scheme["name"]
    category = scheme.get("category", "")
    description = scheme.get("description", "")
    benefits = "; ".join(scheme.get("benefits", []))
    documents = "; ".join(scheme.get("documents", []))
    keywords = "; ".join(scheme.get("keywords", []))
    apply_url = scheme.get("apply_url", "")
    state = scheme.get("state", "all")
    benefit_score = scheme.get("benefit_score", 50)
    urgency_score = scheme.get("urgency_score", 50)

    # Flatten eligibility
    elig = scheme.get("eligibility", {})
    elig_parts = []
    for k, v in elig.items():
        if isinstance(v, list):
            elig_parts.append(f"{k}: {', '.join(str(x) for x in v)}")
        else:
            elig_parts.append(f"{k}: {v}")
    eligibility_str = "; ".join(elig_parts)

    shared_meta = {
        "scheme_id": sid,
        "name": name,
        "category": category,
        "apply_url": apply_url,
        "state": state,
        "benefit_score": benefit_score,
        "urgency_score": urgency_score,
        "eligibility_raw": json.dumps(elig),
        "benefits_raw": benefits,
        "documents_raw": documents,
    }

    chunks = [
        {
            "id": f"{sid}_chunk_0",
            "text": f"{name}. {description}. Category: {category}. Keywords: {keywords}.",
            "metadata": {**shared_meta, "chunk_type": "overview"},
        },
        {
            "id": f"{sid}_chunk_1",
            "text": f"{name}. Eligibility: {eligibility_str}. Keywords: {keywords}.",
            "metadata": {**shared_meta, "chunk_type": "eligibility"},
        },
        {
            "id": f"{sid}_chunk_2",
            "text": f"{name}. Benefits: {benefits}. Documents required: {documents}. Apply at: {apply_url}.",
            "metadata": {**shared_meta, "chunk_type": "benefits"},
        },
    ]
    return chunks


def prepare_chunks_for_ingestion() -> List[Dict[str, Any]]:
    """
    Load schemes, chunk them, embed all chunks, and return ready-to-ingest list.
    Each item: {"id", "text", "embedding", "metadata"}
    """
    schemes = load_schemes()
    all_chunks = []
    for scheme in schemes:
        all_chunks.extend(_chunk_scheme(scheme))

    texts = [c["text"] for c in all_chunks]
    print(f"[SchemesLoader] Embedding {len(texts)} chunks...")
    embeddings = embed_batch(texts)

    for chunk, emb in zip(all_chunks, embeddings):
        chunk["embedding"] = emb

    print(f"[SchemesLoader] {len(all_chunks)} chunks ready for ingestion.")
    return all_chunks
