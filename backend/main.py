"""
FastAPI backend for AI Citizen Copilot.
"""

import os
from contextlib import asynccontextmanager
from typing import Dict, Any, Optional

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

load_dotenv()

from backend.vector_store import collection_count
from backend.schemes_loader import prepare_chunks_for_ingestion
from backend.vector_store import ingest_schemes
from backend.rag_pipeline import run_rag_pipeline


# ── Startup ───────────────────────────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Auto-ingest schemes on startup if ChromaDB is empty."""
    count = collection_count()
    if count == 0:
        print("[Startup] ChromaDB is empty. Ingesting schemes...")
        chunks = prepare_chunks_for_ingestion()
        ingest_schemes(chunks)
        print(f"[Startup] Ingested {len(chunks)} chunks.")
    else:
        print(f"[Startup] ChromaDB already has {count} documents. Skipping ingestion.")
    yield


# ── App ───────────────────────────────────────────────────────────────────────

app = FastAPI(
    title="AI Citizen Copilot API",
    description="RAG-powered assistant for Indian government welfare schemes",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Models ────────────────────────────────────────────────────────────────────

class QueryRequest(BaseModel):
    query: str
    profile: Optional[Dict[str, Any]] = None


class IngestResponse(BaseModel):
    status: str
    chunks_ingested: int


# ── Routes ────────────────────────────────────────────────────────────────────

@app.get("/api/health")
async def health_check():
    return {
        "status": "ok",
        "service": "AI Citizen Copilot",
        "chroma_docs": collection_count(),
    }


@app.post("/api/ingest", response_model=IngestResponse)
async def ingest():
    """Manually trigger scheme ingestion into ChromaDB."""
    try:
        chunks = prepare_chunks_for_ingestion()
        ingest_schemes(chunks)
        return IngestResponse(status="success", chunks_ingested=len(chunks))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/query")
async def query_endpoint(request: QueryRequest):
    """
    Main RAG query endpoint.
    Returns: response text, top schemes, intent, language, profile.
    """
    if not request.query or not request.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty.")

    try:
        result = run_rag_pipeline(
            query=request.query.strip(),
            user_profile=request.profile or {},
        )
        return result
    except Exception as e:
        print(f"[API] Error in /api/query: {e}")
        raise HTTPException(status_code=500, detail=f"Internal error: {str(e)}")
