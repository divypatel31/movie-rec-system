const express = require("express");
const { getData, upsertRating, getUserRatings } = require("../services/dataStore");

const router = express.Router();

// POST /api/ratings { userId, movieId, rating }
router.post("/", (req, res) => {
  const userId = Number(req.body.userId);
  const movieId = Number(req.body.movieId);
  const rating = Number(req.body.rating);

  if (!userId || !movieId) {
    return res.status(400).json({ error: "userId and movieId are required" });
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ error: "rating must be an integer from 1 to 5" });
  }

  const { movieById } = getData();
  if (!movieById.has(movieId)) {
    return res.status(404).json({ error: `Unknown movieId ${movieId}` });
  }

  upsertRating(userId, movieId, rating);
  res.status(201).json({ userId, movieId, rating });
});

// GET /api/ratings?user_id=1
router.get("/", (req, res) => {
  const userId = Number(req.query.user_id);
  if (!userId) return res.status(400).json({ error: "user_id is required" });
  res.json({ userId, results: getUserRatings(userId) });
});

module.exports = router;
