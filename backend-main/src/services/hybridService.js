const { getData } = require("./dataStore");
const { recommendForUser } = require("./collaborativeFiltering");
const { getContentBased } = require("./mlClient");
const { explainHybrid } = require("../utils/explain");

/**
 * The unique piece of this project: a hybrid engine that blends "people like
 * you enjoyed this" (collaborative) with "this is like what you already
 * enjoy" (content-based TF-IDF, via the ml-microservice), then explains each
 * result in plain language instead of returning a bare ranked list.
 *
 * @param {number} userId
 * @param {string} [seedTitle] - movie to seed content-based similarity with;
 *   defaults to the user's highest-rated movie.
 * @param {number} topN
 * @param {number} weight - 0..1, how much to favor collaborative vs content.
 */
async function recommendHybrid(userId, seedTitle, topN = 10, weight = 0.5) {
  const { ratings, movieById } = getData();

  const collaborative = recommendForUser(userId, topN * 2);

  let effectiveSeed = seedTitle;
  if (!effectiveSeed) {
    const userRatings = ratings.filter((r) => r.userId === userId);
    if (userRatings.length === 0) {
      throw new Error(`No ratings found for userId ${userId}; pass a seed title instead`);
    }
    const top = userRatings.sort((a, b) => b.rating - a.rating)[0];
    effectiveSeed = movieById.get(top.movieId).title;
  }

  const contentResponse = await getContentBased(effectiveSeed, topN * 2);
  const content = contentResponse.results;

  const maxCollabScore = Math.max(1e-9, ...collaborative.map((r) => r.score));

  const merged = new Map();

  for (const c of collaborative) {
    merged.set(c.movieId, {
      movieId: c.movieId,
      title: c.title,
      genres: c.genres,
      collabScore: c.score / maxCollabScore,
      contentScore: 0,
      becauseYouLiked: c.becauseYouLiked,
      sharedGenres: [],
      sharedTags: [],
    });
  }

  for (const c of content) {
    const existing = merged.get(c.movieId);
    if (existing) {
      existing.contentScore = c.score;
      existing.sharedGenres = c.sharedGenres;
      existing.sharedTags = c.sharedTags;
    } else {
      merged.set(c.movieId, {
        movieId: c.movieId,
        title: c.title,
        genres: c.genres,
        collabScore: 0,
        contentScore: c.score,
        becauseYouLiked: null,
        sharedGenres: c.sharedGenres,
        sharedTags: c.sharedTags,
      });
    }
  }

  const results = Array.from(merged.values())
    .map((m) => {
      const combined = weight * m.collabScore + (1 - weight) * m.contentScore;
      const hasCollaborative = m.collabScore > 0;
      const hasContent = m.contentScore > 0;
      return {
        movieId: m.movieId,
        title: m.title,
        genres: m.genres,
        score: Number(combined.toFixed(4)),
        signals: {
          collaborative: Number(m.collabScore.toFixed(4)),
          content: Number(m.contentScore.toFixed(4)),
        },
        explanation: explainHybrid({
          hasCollaborative,
          hasContent,
          becauseYouLiked: m.becauseYouLiked,
          sharedGenres: m.sharedGenres,
          sharedTags: m.sharedTags,
          query: effectiveSeed,
        }),
      };
    })
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topN);

  return { seed: effectiveSeed, weight, results };
}

module.exports = { recommendHybrid };
