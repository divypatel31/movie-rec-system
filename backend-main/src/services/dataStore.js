const fs = require("fs");
const path = require("path");
const { parse } = require("csv-parse/sync");

const DATA_DIR = path.join(__dirname, "..", "..", "..", "data");

function loadCsv(filename) {
  const raw = fs.readFileSync(path.join(DATA_DIR, filename), "utf-8");
  return parse(raw, { columns: true, skip_empty_lines: true });
}

let cache = null;

function getData() {
  if (cache) return cache;

  const movies = loadCsv("movies.csv").map((m) => ({
    movieId: Number(m.movieId),
    title: m.title,
    genres: m.genres,
  }));

  const ratings = loadCsv("ratings.csv").map((r) => ({
    userId: Number(r.userId),
    movieId: Number(r.movieId),
    rating: Number(r.rating),
  }));

  const movieById = new Map(movies.map((m) => [m.movieId, m]));

  cache = { movies, ratings, movieById };
  return cache;
}

module.exports = { getData };

/**
 * Writes the current in-memory ratings back to ratings.csv in full. Simple
 * rewrite-the-whole-file approach — the sample dataset is small, and this
 * avoids the edge cases of append-only writes (duplicate rows, partial
 * writes) for a demo-scale project.
 */
function saveRatings(ratings) {
  const header = "userId,movieId,rating";
  const rows = ratings.map((r) => `${r.userId},${r.movieId},${r.rating}`);
  const content = [header, ...rows].join("\n") + "\n";
  fs.writeFileSync(path.join(DATA_DIR, "ratings.csv"), content, "utf-8");
}

/**
 * Adds a new rating, or overwrites the existing one if this user already
 * rated this movie — rating something twice should update your opinion,
 * not create a duplicate that double-counts in collaborative filtering.
 */
function upsertRating(userId, movieId, rating) {
  const data = getData();
  const existingIndex = data.ratings.findIndex(
    (r) => r.userId === userId && r.movieId === movieId
  );
  if (existingIndex >= 0) {
    data.ratings[existingIndex].rating = rating;
  } else {
    data.ratings.push({ userId, movieId, rating });
  }
  saveRatings(data.ratings);
  return data.ratings;
}

function getUserRatings(userId) {
  const data = getData();
  return data.ratings.filter((r) => r.userId === userId);
}

module.exports.upsertRating = upsertRating;
module.exports.getUserRatings = getUserRatings;
