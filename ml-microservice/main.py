"""
ML Microservice — content-based movie recommendations.

Responsible for one thing only: given a movie title (or a movieId), return the
most similar movies based on genres + tags, using a TF-IDF + cosine-similarity
model. This service is intentionally decoupled from ratings/users — it never
sees who is asking, only "what is this movie like".
"""
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from content_model import ContentModel

app = FastAPI(
    title="Movie Rec — Content Microservice",
    description="Content-based recommendations via TF-IDF over genres + tags.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

model = ContentModel()


@app.get("/health")
def health():
    return {"status": "ok", "movies_indexed": model.movie_count()}


@app.get("/movies")
def list_movies():
    """Full catalog — used by the frontend for search suggestions."""
    return model.list_movies()


@app.get("/recommend")
def recommend(
    title: str = Query(..., description="Movie title to find similar movies for"),
    top_n: int = Query(10, ge=1, le=50),
):
    """
    Returns movies most similar in genre/tag-space to `title`, each with a
    similarity score (0-1) and the specific shared genres/tags that drove the
    match — this is what powers the "why recommended" explanation upstream.
    """
    match = model.find_title(title)
    if match is None:
        raise HTTPException(status_code=404, detail=f"No movie matching '{title}' in catalog")

    results = model.similar_to(match["movieId"], top_n=top_n)
    return {
        "query": match["title"],
        "matchedMovieId": match["movieId"],
        "results": results,
    }


@app.get("/similar-by-id")
def similar_by_id(movie_id: int, top_n: int = Query(10, ge=1, le=50)):
    """Same as /recommend but keyed by movieId — used internally by backend-main."""
    if not model.has_movie(movie_id):
        raise HTTPException(status_code=404, detail=f"Unknown movieId {movie_id}")
    return {"movieId": movie_id, "results": model.similar_to(movie_id, top_n=top_n)}
