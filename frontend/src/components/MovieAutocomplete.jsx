import { useEffect, useRef, useState } from "react";
import { getMovies } from "../services/api.js";

// Module-level cache: the catalog is small and static within a session, so
// fetch it once no matter how many times this component mounts.
let moviesCache = null;

export default function MovieAutocomplete({ value, onChange, placeholder }) {
  const [movies, setMovies] = useState(moviesCache || []);
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (moviesCache) return;
    getMovies()
      .then((data) => {
        moviesCache = data.results;
        setMovies(moviesCache);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const query = value.trim().toLowerCase();
  const suggestions =
    query.length === 0
      ? []
      : movies.filter((m) => m.title.toLowerCase().includes(query)).slice(0, 6);

  return (
    <div ref={containerRef} className="relative flex-1">
      <input
        type="text"
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        placeholder={placeholder}
        autoComplete="off"
        className="w-full rounded-sm border border-marquee-line bg-marquee-surface px-4 py-3 text-sm placeholder:text-marquee-muted focus:border-marquee-amber focus:outline-none"
      />
      {open && suggestions.length > 0 && (
        <ul className="absolute z-20 mt-1 w-full overflow-hidden rounded-sm border border-marquee-line bg-marquee-surfaceAlt shadow-lg">
          {suggestions.map((m) => (
            <li key={m.movieId}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onChange(m.title);
                  setOpen(false);
                }}
                className="flex w-full items-center justify-between px-4 py-2 text-left text-sm text-marquee-text hover:bg-marquee-line/50"
              >
                <span>{m.title}</span>
                <span className="text-[11px] text-marquee-muted">
                  {m.genres.split("|")[0]}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}