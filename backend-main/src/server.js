const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
require("dotenv").config();

const recommendRoutes = require("./routes/recommend.routes");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

app.get("/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/recommend", recommendRoutes);

app.use((req, res) => res.status(404).json({ error: "Not found" }));

app.listen(PORT, () => {
  console.log(`backend-main listening on http://localhost:${PORT}`);
});
