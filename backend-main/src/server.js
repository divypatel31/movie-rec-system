const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
require("dotenv").config();

const recommendRoutes = require("./routes/recommend.routes");
const trendingRoutes = require("./routes/trending.routes");
const ratingsRoutes = require("./routes/ratings.routes");
const moviesRoutes = require("./routes/movies.routes");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

app.get("/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/recommend", recommendRoutes);
app.use("/api/trending", trendingRoutes);
app.use("/api/ratings", ratingsRoutes);
app.use("/api/movies", moviesRoutes);

app.use((req, res) => res.status(404).json({ error: "Not found" }));

app.listen(PORT, () => {
  console.log(`backend-main listening on http://localhost:${PORT}`);
});