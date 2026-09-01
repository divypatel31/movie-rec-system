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
