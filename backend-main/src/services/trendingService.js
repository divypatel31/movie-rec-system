const { getData } = require("./dataStore");

/**
 * "Trending" and "Top 10" without a real-time event stream: derived from
 * rating activity using a Bayesian-adjusted average — the same idea real
 * platforms use so a single 5-star rating can't outrank a movie with broad,
 * sustained approval. `trendingScore` blends volume and quality; `Top 10` is
 * simply the top slice of that same ranking.
 */
function computeRankings() {
  const { movies, ratings } = getData();

  const statsByMovie = new Map();
  for (const r of ratings) {
    if (!statsByMovie.has(r.movieId)) statsByMovie.set(r.movieId, { count: 0, sum: 0 });
    const s = statsByMovie.get(r.movieId);
    s.count += 1;
    s.sum += r.rating;
  }

  const globalAvg =
    ratings.reduce((acc, r) => acc + r.rating, 0) / Math.max(1, ratings.length);
  const CONFIDENCE = 3; // "votes" of prior belief, pulling sparsely-rated titles toward the mean

  return movies
    .map((m) => {
      const stats = statsByMovie.get(m.movieId) || { count: 0, sum: 0 };
      const averageRating = stats.count ? stats.sum / stats.count : 0;
      const trendingScore =
        (CONFIDENCE * globalAvg + stats.sum) / (CONFIDENCE + stats.count);
      return {
        movieId: m.movieId,
        title: m.title,
        genres: m.genres,
        ratingCount: stats.count,
        averageRating: Number(averageRating.toFixed(2)),
        trendingScore: Number(trendingScore.toFixed(4)),
      };
    })
    .sort((a, b) => b.trendingScore - a.trendingScore || b.ratingCount - a.ratingCount);
}

function getTrending(topN = 12) {
  return computeRankings().slice(0, topN);
}

function getTop10() {
  return computeRankings().slice(0, 10);
}

module.exports = { getTrending, getTop10 };
