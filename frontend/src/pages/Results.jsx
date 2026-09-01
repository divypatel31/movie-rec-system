import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import MovieCard from "../components/MovieCard.jsx";
import { getUserBased, getContentBased, getHybrid } from "../services/api.js";

export default function Results() {
  const [searchParams] = useSearchParams();
  const mode = searchParams.get("mode") || "hybrid";
  const title = searchParams.get("title") || "";
  const userId = searchParams.get("userId") || "";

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
          />
        ))}
      </div>
    </div>
  );
}
