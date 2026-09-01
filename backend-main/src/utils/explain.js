/**
 * Turns raw signal (which model matched, why, how strongly) into a short,
 * specific sentence a user can actually evaluate — the core "uniqueness" of
 * this project: every recommendation ships with a reason, not just a score.
 */

function explainCollaborative({ becauseYouLiked }) {
  return `Because you rated "${becauseYouLiked.title}" ${becauseYouLiked.rating}/5, and viewers with similar taste also loved this.`;
}

function explainContent({ sharedGenres, sharedTags, query }) {
  const bits = [];
  if (sharedGenres.length) bits.push(`shares ${sharedGenres.join(", ")}`);
  if (sharedTags.length) bits.push(`similar themes (${sharedTags.join(", ")})`);
  const detail = bits.length ? bits.join(" and ") : "a similar style";
  return `Because it ${detail} with "${query}".`;
}

function explainHybrid({ hasCollaborative, hasContent, becauseYouLiked, sharedGenres, sharedTags, query }) {
  if (hasCollaborative && hasContent) {
    return `Because you rated "${becauseYouLiked.title}" highly, and it also shares ${
      sharedGenres.slice(0, 2).join(", ") || "similar themes"
    } with "${query}" — a strong match on both taste and content.`;
  }
  if (hasCollaborative) return explainCollaborative({ becauseYouLiked });
  return explainContent({ sharedGenres, sharedTags, query });
}

module.exports = { explainCollaborative, explainContent, explainHybrid };
