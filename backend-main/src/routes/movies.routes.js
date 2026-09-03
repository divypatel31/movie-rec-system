const express = require("express");
const { getAllMovies } = require("../services/mlClient");

const router = express.Router();

// GET /api/movies — full catalog, used to power search autocomplete so
// title lookups can't silently typo their way to the wrong movie.
router.get("/", async (req, res) => {
  try {
    const movies = await getAllMovies();
    res.json({ results: movies });
  } catch (err) {
    const status = err.response?.status || 502;
    const detail = err.response?.data?.detail || "ml-microservice unavailable";
    res.status(status).json({ error: detail });
  }
});

module.exports = router;