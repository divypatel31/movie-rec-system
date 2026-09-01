# Reel — Explainable Movie Recommendations

A movie recommendation system with a hook most demo recommenders skip:
**every recommendation says why it was picked.** Not just a ranked list — a
sentence you can actually evaluate ("because you rated *Inception* 5/5, and
it shares Sci-Fi/Thriller with *Get Out*").

## Why this is different

Most starter recommenders stop at "here's a score." This one merges two
independent signals and explains the blend:

- **Collaborative filtering** (`backend-main`) — item-based, "viewers with
  similar taste to you also liked this."
- **Content-based filtering** (`ml-microservice`) — TF-IDF over genres and
  tags, "this is similar in style/theme to a movie you already like."
- **Hybrid engine** (`backend-main`) — blends both scores with a tunable
  weight and generates a plain-language reason for every result, citing the
  specific rating or shared genres/tags that drove it.

It also ships with a small **built-in sample catalog** (20 movies, 8 users)
so it runs immediately — no need to hunt down and place MovieLens CSVs
before you can see it work. Swap in the full MovieLens dataset later by
replacing the files in `data/`.

## Project structure

```text
movie-rec-system/
├── data/                    # Shared CSVs: movies, tags, ratings (sample data included)
├── frontend/                # React + Vite + Tailwind UI
├── backend-main/            # Express API — collaborative filtering + hybrid engine
├── ml-microservice/         # FastAPI — content-based TF-IDF model
└── docker-compose.yml       # One-command local run of all three services
```

Each service is independently runnable and only talks to the others over
HTTP — `backend-main` calls `ml-microservice` for content-based scores, and
the frontend only ever talks to `backend-main`.

## Prerequisites

- Node.js 18+
- Python 3.9+
- Docker + Docker Compose (optional, for the one-command run)

## Run locally

### Option A — Docker Compose (all three services)

```bash
docker compose up --build
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000
- ML microservice: http://localhost:8000

### Option B — run each service manually

**ML microservice**

```bash
cd ml-microservice
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

**Backend**

```bash
cd backend-main
cp .env.example .env
npm install
npm run dev
```

**Frontend**

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Then open http://localhost:5173.

## Using your own dataset

The included `data/movies.csv`, `data/tags.csv`, and `data/ratings.csv` are a
small hand-built sample so the app works out of the box. To use the full
[MovieLens](https://grouplens.org/datasets/movielens/) dataset instead,
replace those three files with matching `movies.csv` / `tags.csv` /
`ratings.csv` (same column names) and restart the services.

## API reference

### Backend (`http://localhost:5000`)

| Endpoint | Description |
|---|---|
| `GET /api/recommend/user-based?user_id=1&top_n=10` | Collaborative filtering only |
| `GET /api/recommend/content-based?title=Inception&top_n=10` | Content-based only (proxies the ML microservice) |
| `GET /api/recommend/hybrid?user_id=1&title=Inception&top_n=10&weight=0.5` | Hybrid, blended by `weight` (0 = pure content, 1 = pure collaborative). `title` is optional — defaults to the user's highest-rated movie. |

### ML microservice (`http://localhost:8000`)

| Endpoint | Description |
|---|---|
| `GET /recommend?title=Inception&top_n=10` | Content-based similarity by title |
| `GET /similar-by-id?movie_id=1&top_n=10` | Same, by movieId (used internally by the backend) |
| `GET /movies` | Full catalog, for search/autocomplete |

Every result from every endpoint includes an `explanation` field.

## Design notes

- **Item-based, not user-based, collaborative filtering.** With a small
  sample dataset, item-item similarity is far more stable than user-user
  similarity, and it lets the API name exactly which of a user's own ratings
  drove each suggestion.
- **Genres are weighted above tags** in the TF-IDF "soup" for content
  similarity, so broad genre match still counts but specific shared themes
  push a score higher — this is what makes explanations feel specific rather
  than generic.
- **Services stay decoupled.** `ml-microservice` never sees user data; it
  only ever answers "what is this movie like." `backend-main` owns all
  personalization and is the only service the frontend talks to.

## Roadmap ideas

- Persist ratings in a real database instead of CSV (Postgres + Prisma/SQLAlchemy)
- User accounts and a "rate a movie" flow that feeds back into collaborative filtering
- Cache TF-IDF matrix rebuilds and add incremental updates as new movies are added
- A/B test different hybrid weights per user

## License

MIT
