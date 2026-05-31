import os
from typing import List, Dict, Any
import chromadb

_client = None
_collection = None

COLLECTION_NAME = "schemes"


def _get_client():
    global _client
    if _client is None:
        path = os.getenv("CHROMA_DB_PATH", "./chroma_db")
        os.makedirs(path, exist_ok=True)
        _client = chromadb.PersistentClient(path=path)
    return _client


def get_collection():
    global _collection
    if _collection is None:
        client = _get_client()
        _collection = client.get_or_create_collection(
            name=COLLECTION_NAME
        )
    return _collection


def ingest_schemes(chunks):
    collection = get_collection()

    collection.upsert(
        ids=[c["id"] for c in chunks],
        documents=[c["text"] for c in chunks],
        embeddings=[c["embedding"] for c in chunks],
        metadatas=[c["metadata"] for c in chunks],
    )

    print(f"[VectorStore] Ingested {len(chunks)} chunks")


def query_schemes(embedding, n_results=10):
    collection = get_collection()

    res = collection.query(
        query_embeddings=[embedding],
        n_results=n_results,
        include=["documents", "metadatas", "distances"]
    )

    out = []
    for d, m, dist in zip(
        res["documents"][0],
        res["metadatas"][0],
        res["distances"][0]
    ):
        out.append({
            "text": d,
            "metadata": m,
            "distance": dist
        })

    return out


def collection_count():
    try:
        return get_collection().count()
    except:
        return 0