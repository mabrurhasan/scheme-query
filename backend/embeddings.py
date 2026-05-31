from sentence_transformers import SentenceTransformer

_model = None


def get_model():
    global _model
    if _model is None:
        print("[Embeddings] Loading model: all-MiniLM-L6-v2")
        _model = SentenceTransformer("all-MiniLM-L6-v2")
    return _model


def embed_text(text: str):
    model = get_model()
    return model.encode(text).tolist()


# ✅ ADD THIS (FIX)
def embed_batch(texts):
    model = get_model()
    return model.encode(texts).tolist()