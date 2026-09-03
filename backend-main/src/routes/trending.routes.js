const express = require("express");
const { getTrending, getTop10 } = require("../services/trendingService");

const router = express.Router();

// GET /api/trending?top_n=12
router.get("/", (req, res) => {
  const topN = Number(req.query.top_n) || 12;
  res.json({ results: getTrending(topN) });
});

// GET /api/trending/top10
router.get("/top10", (req, res) => {
  res.json({ results: getTop10() });
});

module.exports = router;
