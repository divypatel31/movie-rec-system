const axios = require("axios");

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || "http://localhost:8000";

async function getContentBased(title, topN = 10) {
  const { data } = await axios.get(`${ML_SERVICE_URL}/recommend`, {
    params: { title, top_n: topN },
  });
  return data;
}

async function getSimilarById(movieId, topN = 10) {
  const { data } = await axios.get(`${ML_SERVICE_URL}/similar-by-id`, {
    params: { movie_id: movieId, top_n: topN },
  });
  return data.results;
}

async function getAllMovies() {
  const { data } = await axios.get(`${ML_SERVICE_URL}/movies`);
  return data;
}

module.exports = { getContentBased, getSimilarById, getAllMovies };