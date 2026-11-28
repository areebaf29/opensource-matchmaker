"""Semantic similarity with Sentence Transformers and TF-IDF fallback."""
from functools import lru_cache
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from app.core.config import settings

@lru_cache(maxsize=1)
def _embedding_model(model_name):
    from sentence_transformers import SentenceTransformer
    return SentenceTransformer(model_name)

def semantic_similarity(a: str,b: str):
    if not a.strip() or not b.strip(): return 0.0
    if settings.enable_embeddings:
        try:
            vectors=_embedding_model(settings.embedding_model).encode([a,b],normalize_embeddings=True)
            return float(np.clip(np.dot(vectors[0],vectors[1]),0,1))
        except Exception: pass  # Optional model unavailable; fall back to TF-IDF.
    try:
        mat=TfidfVectorizer(ngram_range=(1,2),stop_words="english").fit_transform([a,b])
        return float(cosine_similarity(mat[0],mat[1])[0,0])
    except ValueError: return 0.0
