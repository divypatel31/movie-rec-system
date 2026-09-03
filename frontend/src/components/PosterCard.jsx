const PALETTE = [
  ["#1B1E29", "#E8A33D"],
  ["#1B1E29", "#C65D42"],
  ["#1B1E29", "#4E8B8B"],
  ["#1B1E29", "#7C9A5C"],
  ["#1B1E29", "#8B6FB0"],
];

const GENRE_ICON = {
  "Sci-Fi": "🚀",
  Action: "💥",
  Drama: "🎭",
  Thriller: "🔍",
  Crime: "🕵️",
  Romance: "💌",
  Musical: "🎵",
  Animation: "🎨",
  Family: "🏡",
  Adventure: "🧭",
  Comedy: "😂",
  Horror: "👻",
  Mystery: "❓",
  Music: "🎼",
};

function hashTitle(title) {
  let h = 0;
  for (let i = 0; i < title.length; i++) h = (h * 31 + title.charCodeAt(i)) >>> 0;
  return h;
}

/**
 * Deterministic generated "poster" instead of a real movie poster image —
 * real posters are copyrighted promotional artwork. Same title always
 * produces the same tile, so it still reads as a stable identity per movie.
 */
export default function PosterCard({ title, genres, rank, onClick, onWatchParty }) {
  const [bg, accent] = PALETTE[hashTitle(title) % PALETTE.length];
  const primaryGenre = genres.split("|")[0];
  const icon = GENRE_ICON[primaryGenre] || "🎬";

  return (
    <div className="group relative w-40 flex-shrink-0 sm:w-44">
      {rank && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -left-3 -top-3 z-10 font-display text-6xl leading-none text-marquee-bg"
          style={{ WebkitTextStroke: `2px ${accent}` }}
        >
          {rank}
        </span>
      )}
      <button
        type="button"
        onClick={onClick}
        className="relative flex aspect-[2/3] w-full flex-col items-center justify-center gap-2 overflow-hidden rounded-sm border border-marquee-line text-left transition-transform group-hover:-translate-y-1"
        style={{ background: `linear-gradient(160deg, ${bg}, ${accent}33)` }}
      >
        <span className="text-4xl">{icon}</span>
        <span className="px-3 text-center font-display text-lg leading-tight tracking-marquee text-marquee-text">
          {title}
        </span>
      </button>
      <div className="mt-2 flex items-center justify-between gap-2">
        <p className="truncate text-xs text-marquee-muted">{primaryGenre}</p>
        {onWatchParty && (
          <button
            type="button"
            onClick={onWatchParty}
            title="Start a watch party"
            className="flex-shrink-0 text-xs text-marquee-muted hover:text-marquee-amber"
          >
            ▶ party
          </button>
        )}
      </div>
    </div>
  );
}
