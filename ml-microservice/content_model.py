"""
TF-IDF content model over movie genres + tags.

Design note: genres and tags are weighted differently (genres repeated x2) so
that broad genre match still counts, but specific shared tags (e.g. two
mind-bending sci-fi films) push the similarity score higher — that's what
makes the "why recommended" explanations feel specific rather than generic.
"""
import os
from difflib import get_close_matches

import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

DATA_DIR = os.path.join(os.path.dirname(__file__), "..", "data")


class ContentModel:
    def __init__(self, data_dir: str = DATA_DIR):
        movies_path = os.path.join(data_dir, "movies.csv")
        tags_path = os.path.join(data_dir, "tags.csv")

        self.movies = pd.read_csv(movies_path)
        tags = pd.read_csv(tags_path)

        tags_grouped = (
            tags.groupby("movieId")["tag"].apply(lambda t: " ".join(t)).reset_index()
        )
        self.movies = self.movies.merge(tags_grouped, on="movieId", how="left")
        self.movies["tag"] = self.movies["tag"].fillna("")
        self.movies["genre_text"] = self.movies["genres"].str.replace("|", " ", regex=False)

        # Genres weighted x2: they carry more signal than any single tag.
        self.movies["soup"] = (
            (self.movies["genre_text"] + " ") * 2 + self.movies["tag"]
        )

        self.vectorizer = TfidfVectorizer(stop_words="english")
        self.matrix = self.vectorizer.fit_transform(self.movies["soup"])
        self.similarity = cosine_similarity(self.matrix)

        self._id_to_index = {
            mid: idx for idx, mid in enumerate(self.movies["movieId"])
        }

    def movie_count(self) -> int:
        return len(self.movies)

    def has_movie(self, movie_id: int) -> bool:
        return movie_id in self._id_to_index

    def list_movies(self):
        return self.movies[["movieId", "title", "genres"]].to_dict(orient="records")

    def find_title(self, query: str):
        """Case-insensitive exact match, falling back to fuzzy match."""
        exact = self.movies[self.movies["title"].str.lower() == query.strip().lower()]
        if not exact.empty:
            row = exact.iloc[0]
            return {"movieId": int(row["movieId"]), "title": row["title"]}

        titles = self.movies["title"].tolist()
        close = get_close_matches(query, titles, n=1, cutoff=0.4)
        if not close:
            return None
        row = self.movies[self.movies["title"] == close[0]].iloc[0]
        return {"movieId": int(row["movieId"]), "title": row["title"]}

    def similar_to(self, movie_id: int, top_n: int = 10):
        idx = self._id_to_index[movie_id]
        scores = list(enumerate(self.similarity[idx]))
        scores.sort(key=lambda pair: pair[1], reverse=True)

        source_genres = set(self.movies.iloc[idx]["genre_text"].split())
        source_tags = set(self.movies.iloc[idx]["tag"].split())

        results = []
        for other_idx, score in scores:
            if other_idx == idx or score <= 0:
                continue
            row = self.movies.iloc[other_idx]
            shared_genres = sorted(source_genres & set(row["genre_text"].split()))
            shared_tags = sorted(source_tags & set(row["tag"].split()))
            results.append(
                {
                    "movieId": int(row["movieId"]),
                    "title": row["title"],
                    "genres": row["genres"],
                    "score": round(float(score), 4),
                    "sharedGenres": shared_genres,
                    "sharedTags": shared_tags,
                }
            )
            if len(results) >= top_n:
                break
        return results
