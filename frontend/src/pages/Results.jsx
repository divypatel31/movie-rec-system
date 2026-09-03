import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import MovieCard from "../components/MovieCard.jsx";
import {
  getUserBased,
  getContentBased,
  getHybrid,
  getUserRatings,
  submitRating,
} from "../services/api.js";
import { useCurrentUser } from "../hooks/useCurrentUser.js";

export default function Results() {
  const [searchParams] = useSearchParams();
  const mode = searchParams.get("mode") || "hybrid";
  const title = searchParams.get("title") || "";
  const userId = searchParams.get("userId") || "";

  const { userId: currentUserId } = useCurrentUser();
  const [ratings, setRatings] = useState({}); // movieId -> rating, for the current browser's identity

  const [state, setState] = useState({ loading: true, error: null, results: [] });

  useEffect(() => {
    let cancelled = false;

    async function run() {
      setState({ loading: true, error: null, results: [] });
      try {
        let data;
        if (mode === "content") {
          if (!title) throw new Error("Enter a movie title first.");
          data = await getContentBased(title);
        } else if (mode === "collaborative") {
          if (!userId) throw new Error("Enter a user ID first.");
          data = await getUserBased(userId);
        } else {
          if (!userId) throw new Error("Hybrid mode needs a user ID.");
          data = await getHybrid(userId, title || undefined);
        }
        if (!cancelled) setState({ loading: false, error: null, results: data.results });
      } catch (err) {
        if (!cancelled) setState({ loading: false, error: err.message, results: [] });
      }
    }

    run();
    return () => {
      cancelled = true;
    };
  }, [mode, title, userId]);

  // Load this browser's own ratings (independent of the search's userId,
  // which might be one of the sample demo users) so stars reflect what
  // *you* already rated.
  useEffect(() => {
    getUserRatings(currentUserId)
      .then((data) => {
        const map = {};
        data.results.forEach((r) => {
          map[r.movieId] = r.rating;
        });
        setRatings(map);
      })
      .catch(() => {});
  }, [currentUserId]);

  const handleRate = async (movieId, rating) => {
    setRatings((prev) => ({ ...prev, [movieId]: rating })); // optimistic
    try {
      await submitRating(currentUserId, movieId, rating);
    } catch {
      // rare in this demo setup; leave the optimistic value in place rather
      // than jar the UI by reverting it
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <Link to="/" className="text-xs text-marquee-muted hover:text-marquee-amber">
        &larr; New search
      </Link>

      <h2 className="mt-3 font-display text-3xl tracking-marquee">
        {mode === "hybrid" && "Hybrid picks"}
        {mode === "content" && `Similar to "${title}"`}
        {mode === "collaborative" && `Picked for user ${userId}`}
      </h2>

      <p className="mt-1 text-xs text-marquee-muted">
        Rating as guest #{currentUserId} — ratings you leave here feed straight
        back into your own hybrid recommendations.
      </p>

      {state.loading && (
        <p className="mt-6 text-sm text-marquee-muted">Ranking recommendations…</p>
      )}

      {state.error && (
        <p className="mt-6 rounded-sm border border-marquee-rust/40 bg-marquee-rust/10 p-4 text-sm text-marquee-rust">
          {state.error}
        </p>
      )}

      {!state.loading && !state.error && state.results.length === 0 && (
        <p className="mt-6 text-sm text-marquee-muted">
          Nothing matched. Try a different title or user ID.
        </p>
      )}

      <div className="mt-6 flex flex-col gap-4">
        {state.results.map((r, i) => (
          <MovieCard
            key={r.movieId}
            rank={i + 1}
            title={r.title}
            genres={r.genres}
            score={r.score}
            explanation={r.explanation}
            userRating={ratings[r.movieId]}
            onRate={(value) => handleRate(r.movieId, value)}
          />
        ))}
      </div>
    </div>
  );
}
