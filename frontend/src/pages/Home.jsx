import { useState } from "react";
import { useNavigate } from "react-router-dom";
import SearchBar from "../components/SearchBar.jsx";
import ModeToggle from "../components/ModeToggle.jsx";

export default function Home() {
  const [mode, setMode] = useState("hybrid");
  const [title, setTitle] = useState("");
  const [userId, setUserId] = useState("");
  const navigate = useNavigate();

  const handleSubmit = () => {
    const params = new URLSearchParams({ mode });
    if (title) params.set("title", title);
    if (userId) params.set("userId", userId);
    navigate(`/results?${params.toString()}`);
  };

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-5xl leading-none tracking-marquee sm:text-6xl">
        Find your next
        <br />
        <span className="text-marquee-amber">watch</span>, explained.
      </h1>
      <p className="mt-4 max-w-md text-sm text-marquee-muted">
        Three engines, one honest answer. Pick a movie, a user, or both — and
        see exactly why each recommendation earned its spot.
      </p>

      <div className="mt-8">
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
        No dataset yet? The app ships with a small built-in sample catalog and
        eight sample users so you can try it immediately.
      </p>
    </div>
  );
}
