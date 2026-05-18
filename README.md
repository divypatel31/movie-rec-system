```markdown
# Movie Recommendation System

A full-stack movie recommendation system with two recommendation paths:
- `backend-main`: user-based collaborative filtering using Node.js + Python
- `ml-microservice`: content-based recommendations via FastAPI + TF-IDF
- `frontend`: React + Vite + Tailwind CSS

## Project Structure

```text
movie-rec-system/
├── frontend/               # React UI
├── backend-main/           # Express backend + collaborative filtering
└── ml-microservice/        # FastAPI microservice + content-based ML
```

## Features

- User-based collaborative filtering recommendations
- Content-based movie recommendations using metadata and tags
- Independent backend and ML microservice
- React frontend for consuming both services

## Prerequisites

- Node.js 18+
- Python 3.9+
- MovieLens dataset files:
  - `movies.csv`
  - `ratings.csv`
  - `tags.csv`

Place dataset files in `ml-microservice/data/`.

## Run Locally

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Main Backend
```bash
cd backend-main
npm install
npm start
```

### ML Microservice
```bash
cd ml-microservice
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

## API Endpoints

### Main Backend (`http://localhost:5000`)
- `GET /api/recommend/user-based?user_id=123`
- Returns user-based movie recommendations

### ML Microservice (`http://localhost:8000`)
- `GET /recommend?title=Inception`
- Returns content-based movie recommendations

## Notes

- Make sure the frontend is configured to call the correct backend ports.
- Use `uvicorn main:app --reload --port 8000` when developing the microservice.
- Verify that dataset files exist in data before running the service.

## Goals

- Demonstrate two recommendation pipelines
- Keep services decoupled for independent development
- Provide a simple full-stack movie recommendation demo
