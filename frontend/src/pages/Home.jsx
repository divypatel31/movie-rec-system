import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import SearchBar from "../components/SearchBar.jsx";
import ModeToggle from "../components/ModeToggle.jsx";
import MovieRow from "../components/MovieRow.jsx";
import { getTrending, getTop10 } from "../services/api.js";
import { useCurrentUser } from "../hooks/useCurrentUser.js";

export default function Home() {
  const { userId: currentUserId } = useCurrentUser();
  const [mode, setMode] = useState("hybrid");
  const [title, setTitle] = useState("");
  const [userId, setUserId] = useState(() => String(currentUserId));
  const [trending, setTrending] = useState([]);
  const [top10, setTop10] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    getTrending(12)
      .then((data) => setTrending(data.results))
      .catch(() => {});
    getTop10()
      .then((data) => setTop10(data.results))
      .catch(() => {});
  }, []);

  const handleSubmit = () => {
    const params = new URLSearchParams({ mode });
    if (title) params.set("title", title);
    if (userId) params.set("userId", userId);
    navigate(`/results?${params.toString()}`);
  };

  const openMovie = (movie) => {
    navigate(`/results?mode=content&title=${encodeURIComponent(movie.title)}`);
  };

  const startParty = () => {
    navigate("/watch-party");
  };

  return (
    <div className="mx-auto max-w-6xl">
      <div className="max-w-2xl">
        <h1 className="font-display text-5xl leading-none tracking-marquee sm:text-6xl">
          Find your next
          <br />
          <span className="text-marquee-amber">watch</span>, explained.
        </h1>
        <p className="mt-4 max-w-md text-sm text-marquee-muted">
          Three engines, one honest answer. Pick a movie, a user, or both —
          and see exactly why each recommendation earned its spot.
        </p>
      </div>

      <MovieRow
        title="🔥 Trending Now"
        items={trending}
        onSelect={openMovie}
        onWatchParty={startParty}
      />
      <MovieRow
        title="Top 10 Today"
        items={top10}
        ranked
        onSelect={openMovie}
        onWatchParty={startParty}
      />

      <div className="mx-auto mt-14 max-w-2xl border-t border-marquee-line pt-10">
        <h2 className="font-display text-2xl tracking-marquee">Custom search</h2>
        <p className="mt-2 text-sm text-marquee-muted">
          Want something specific instead? Pick an engine and search directly.
        </p>

        <div className="mt-6">
          <ModeToggle value={mode} onChange={setMode} />
        </div>

        <div className="mt-6">
          <SearchBar
            mode={mode}
            title={title}
            onTitleChange={setTitle}
            userId={userId}
            onUserIdChange={setUserId}
            onSubmit={handleSubmit}
          />
        </div>

        <p className="mt-4 text-xs text-marquee-muted">
          You're rating as guest #{currentUserId} by default — that field is
          pre-filled with your own ID, so once you rate a couple of movies on
          a results page, hybrid search here will already reflect your taste.
          Sample users 1–8 are still there to try if you'd rather explore the
          built-in demo data.
        </p>
      </div>
    </div>
  );
}
