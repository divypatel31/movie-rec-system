const { getData } = require("./dataStore");

/**
 * Item-based collaborative filtering.
 *
 * Why item-based rather than user-based: with a small/sparse user base (the
 * common case for a fresh deployment before real traffic arrives), item-item
 * similarity is far more stable than user-user similarity, and it lets us
 * name *which* of the user's own ratings drove each suggestion — which is
 * exactly the hook the hybrid explanation layer needs.
 */

function buildItemVectors(ratings) {
  const byMovie = new Map();
  for (const r of ratings) {
    if (!byMovie.has(r.movieId)) byMovie.set(r.movieId, new Map());
    byMovie.get(r.movieId).set(r.userId, r.rating);
  }
  return byMovie;
}

function cosineSimilarity(vecA, vecB) {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (const [user, ratingA] of vecA.entries()) {
    normA += ratingA * ratingA;
    if (vecB.has(user)) dot += ratingA * vecB.get(user);
  }
  for (const ratingB of vecB.values()) normB += ratingB * ratingB;
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

function itemSimilarity(movieIdA, movieIdB, itemVectors) {
  const vecA = itemVectors.get(movieIdA);
  const vecB = itemVectors.get(movieIdB);
  if (!vecA || !vecB) return 0;
  return cosineSimilarity(vecA, vecB);
}

/**
 * @param {number} userId
 * @param {number} topN
 * @returns {Array<{movieId, title, genres, score, becauseYouLiked: {movieId, title, rating}}>}
 */
function recommendForUser(userId, topN = 10) {
  const { ratings, movieById } = getData();
  const itemVectors = buildItemVectors(ratings);

  const userRatings = ratings.filter((r) => r.userId === userId);
  if (userRatings.length === 0) return [];

  const alreadyRated = new Set(userRatings.map((r) => r.movieId));
  const seedRatings = userRatings.filter((r) => r.rating >= 4);
  const seeds = seedRatings.length > 0 ? seedRatings : userRatings;

  const scoreByMovie = new Map(); // movieId -> { score, bestSeed }

  for (const seed of seeds) {
    for (const candidateId of movieById.keys()) {
      if (alreadyRated.has(candidateId)) continue;
      const sim = itemSimilarity(seed.movieId, candidateId, itemVectors);
      if (sim <= 0) continue;

      const weighted = sim * (seed.rating / 5);
      const existing = scoreByMovie.get(candidateId);
      if (!existing || weighted > existing.score) {
        scoreByMovie.set(candidateId, {
          score: (existing ? existing.score : 0) + weighted,
          bestSeed: seed,
          bestSimilarity: sim,
        });
      } else {
        existing.score += weighted;
      }
    }
  }

  const results = Array.from(scoreByMovie.entries())
    .map(([movieId, info]) => {
      const movie = movieById.get(movieId);
      const seedMovie = movieById.get(info.bestSeed.movieId);
      return {
        movieId,
        title: movie.title,
        genres: movie.genres,
        score: Math.min(1, Number(info.score.toFixed(4))),
        becauseYouLiked: {
          movieId: seedMovie.movieId,
          title: seedMovie.title,
          rating: info.bestSeed.rating,
          similarity: Number(info.bestSimilarity.toFixed(4)),
        },
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, topN);

  return results;
}

module.exports = { recommendForUser };
