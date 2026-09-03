const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

async function request(path, params = {}) {
  const url = new URL(`${API_BASE}${path}`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") url.searchParams.set(key, value);
  });

  const res = await fetch(url);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Something went wrong");
  return data;
}

export function getMovies() {
  return request("/api/movies", {});
}

export function getUserBased(userId, topN = 10) {
  return request("/api/recommend/user-based", { user_id: userId, top_n: topN });
}

export function getContentBased(title, topN = 10) {
  return request("/api/recommend/content-based", { title, top_n: topN });
}

export function getHybrid(userId, title, topN = 10, weight = 0.5) {
  return request("/api/recommend/hybrid", {
    user_id: userId,
    title,
    top_n: topN,
    weight,
  });
}

export function getTrending(topN = 12) {
  return request("/api/trending", { top_n: topN });
}

export function getTop10() {
  return request("/api/trending/top10", {});
}

async function requestJson(path, method, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Something went wrong");
  return data;
}

export function submitRating(userId, movieId, rating) {
  return requestJson("/api/ratings", "POST", { userId, movieId, rating });
}

export function getUserRatings(userId) {
  return request("/api/ratings", { user_id: userId });
}
