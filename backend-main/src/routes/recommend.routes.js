const express = require("express");
const { recommendForUser } = require("../services/collaborativeFiltering");
const { getContentBased } = require("../services/mlClient");
const { recommendHybrid } = require("../services/hybridService");
const { explainCollaborative, explainContent } = require("../utils/explain");

const router = express.Router();

// GET /api/recommend/user-based?user_id=1&top_n=10
router.get("/user-based", (req, res) => {
  const userId = Number(req.query.user_id);
  const topN = Number(req.query.top_n) || 10;
  if (!userId) return res.status(400).json({ error: "user_id is required" });

  const results = recommendForUser(userId, topN).map((r) => ({
    ...r,
    explanation: explainCollaborative(r),
  }));

  res.json({ userId, results });
});

// GET /api/recommend/content-based?title=Inception&top_n=10
router.get("/content-based", async (req, res) => {
  const { title } = req.query;
  const topN = Number(req.query.top_n) || 10;
  if (!title) return res.status(400).json({ error: "title is required" });

  try {
    const data = await getContentBased(title, topN);
    const results = data.results.map((r) => ({
      ...r,
      explanation: explainContent({ ...r, query: data.query }),
    }));
    res.json({ query: data.query, results });
  } catch (err) {
    const status = err.response?.status || 502;
    const detail = err.response?.data?.detail || "ml-microservice unavailable";
    res.status(status).json({ error: detail });
  }
});

// GET /api/recommend/hybrid?user_id=1&title=Inception&top_n=10&weight=0.5
router.get("/hybrid", async (req, res) => {
  const userId = Number(req.query.user_id);
  const { title } = req.query;
  const topN = Number(req.query.top_n) || 10;
  const weight = req.query.weight !== undefined ? Number(req.query.weight) : 0.5;

  if (!userId) return res.status(400).json({ error: "user_id is required" });

  try {
    const data = await recommendHybrid(userId, title, topN, weight);
    res.json({ userId, ...data });
  } catch (err) {
    const status = err.response?.status || 400;
    const detail = err.response?.data?.detail || err.message;
    res.status(status).json({ error: detail });
  }
});

module.exports = router;
