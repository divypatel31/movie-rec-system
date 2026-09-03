# Reel — Explainable Movie Recommendations

A movie recommendation system with a hook most demo recommenders skip:
**every recommendation says why it was picked.** Not just a ranked list — a
sentence you can actually evaluate ("because you rated *Inception* 5/5, and
it shares Sci-Fi/Thriller with *Get Out*").

## Why this is different

Most starter recommenders stop at "here's a score," and most watch-party demos
stop at "video syncs." This project pairs both with an emphasis on making the
*reasoning* and the *social moment* visible, not just the mechanics:

- **Collaborative filtering** (`backend-main`) — item-based, "viewers with
  similar taste to you also liked this."
- **Content-based filtering** (`ml-microservice`) — TF-IDF over genres and
  tags, "this is similar in style/theme to a movie you already like."
- **Hybrid engine** (`backend-main`) — blends both scores with a tunable
  weight and generates a plain-language reason for every result, citing the
  specific rating or shared genres/tags that drove it.
- **Watch Party** (`watch-party-service`) — real-time rooms where a group
  presses play together: synced play/pause/seek, live chat, floating emoji
  reactions, and a presence bar showing who's in the room. This is the piece
  that turns a recommendation into something you actually do with friends,
  instead of a list you close the tab on.

It also ships with a small **built-in sample catalog** (20 movies, 8 users)
so recommendations run immediately — no need to hunt down and place
MovieLens CSVs before you can see it work. Swap in the full MovieLens
dataset later by replacing the files in `data/`.

## Project structure

```text
movie-rec-system/
├── data/                    # Shared CSVs: movies, tags, ratings (sample data included)
├── frontend/                # React + Vite + Tailwind UI
├── backend-main/            # Express API — collaborative filtering + hybrid engine
├── ml-microservice/         # FastAPI — content-based TF-IDF model
├── watch-party-service/     # Node + Socket.IO — synced watch-together rooms
└── docker-compose.yml       # One-command local run of all four services
```

Each service is independently runnable and only talks to the others over
HTTP/WebSocket where it needs to — `backend-main` calls `ml-microservice` for
content-based scores; the frontend talks to `backend-main` for recommendations
and directly to `watch-party-service` (over a WebSocket) for room sync. The
two are otherwise unrelated: watch-party-service knows nothing about ratings
or recommendations, only about keeping a room of viewers in sync.

## Prerequisites

- Node.js 18+
- Python 3.9+
- Docker + Docker Compose (optional, for the one-command run)

## Run locally

### Option A — Docker Compose (all four services)

```bash
docker compose up --build
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000
- ML microservice: http://localhost:8000
- Watch party service: http://localhost:7070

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

**Watch party service**

```bash
cd watch-party-service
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
| `GET /api/trending?top_n=12` | Movies ranked by a Bayesian-adjusted rating score — volume and quality blended, so one 5-star vote can't outrank sustained approval |
| `GET /api/trending/top10` | Same ranking, top 10 only — powers the homepage "Top 10 Today" row |
| `POST /api/ratings` | `{ userId, movieId, rating }` (1-5) — adds or updates a rating, persisted to `ratings.csv`. Immediately affects that user's collaborative/hybrid results and the global trending ranking. |
| `GET /api/ratings?user_id=1` | A user's own ratings |

### ML microservice (`http://localhost:8000`)

| Endpoint | Description |
|---|---|
| `GET /recommend?title=Inception&top_n=10` | Content-based similarity by title |
| `GET /similar-by-id?movie_id=1&top_n=10` | Same, by movieId (used internally by the backend) |
| `GET /movies` | Full catalog, for search/autocomplete |

Every result from every endpoint includes an `explanation` field.

### Watch party service (`http://localhost:7070`, WebSocket via Socket.IO)

| Event (client → server) | Payload | Effect |
|---|---|---|
| `room:join` | `{ roomId, username }` | Joins/creates a room; sender gets `room:state` back |
| `player:play` / `player:pause` / `player:seek` | `{ time }` | Broadcast to the rest of the room |
| `player:sync-request` | — | Sender gets `player:sync` with the server's current estimated time |
| `room:set-video` | `{ url }` | Changes the shared video for everyone in the room |
| `chat:message` | `{ text }` | Broadcast to the whole room, including sender |
| `reaction:send` | `{ emoji }` | Broadcast as `reaction:receive`, rendered as a floating animation |

Room state is in-memory only and disappears when the last viewer leaves — no
accounts, no persistence, nothing to clean up. Bring your own direct video
URL (an `.mp4` or similar you have the right to share); a Creative
Commons-licensed demo clip loads by default so a room works immediately.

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
  only ever answers "what is this movie like." `watch-party-service` never
  sees ratings or recommendations; it only keeps a room in sync. Each service
  can be redeployed, scaled, or rewritten independently.
- **Poster art is generated, not fetched.** Real movie posters are
  copyrighted promotional artwork, so each title gets a deterministic
  generated tile (color + genre icon) instead — same movie always renders
  the same way, no licensing risk, no external image API dependency.
- **Ratings are real, not decorative.** Every browser gets a persistent
  anonymous identity (stored locally, no signup); rating a movie writes to
  `ratings.csv` immediately and feeds straight back into that user's
  collaborative/hybrid results and the trending ranking — there's no gap
  between "rate something" and "see it reflected."
- **Sync favors smoothness over precision.** Play/pause/seek broadcast
  immediately, but the periodic drift-correction heartbeat only nudges
  playback if it's off by more than 1.5s — small network jitter never causes
  a visible jump.

## Roadmap ideas

- Persist ratings in a real database instead of CSV (Postgres + Prisma/SQLAlchemy) — the current file-rewrite approach is fine at demo scale but won't hold up under concurrent writes
- Movie search/autocomplete backed by the existing `/movies` endpoint, instead of free-text titles
- Watch-party host controls (only the room creator can change the video)
- Persist watch-party rooms (Redis) so a room survives a service restart
- "Start a watch party" button directly from a recommendation result
- A/B test different hybrid weights per user

## License

MIT
