import RatingStars from "./RatingStars.jsx";

export default function MovieCard({
  rank,
  title,
  genres,
  score,
  explanation,
  userRating = 0,
  onRate,
}) {
  const percent = Math.round(score * 100);

  return (
    <article className="rounded-sm border border-marquee-line bg-marquee-surface p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-xs text-marquee-muted">
            {String(rank).padStart(2, "0")}
          </div>
          <h3 className="font-display text-2xl tracking-marquee">{title}</h3>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {genres.split("|").map((g) => (
              <span
                key={g}
                className="rounded-sm border border-marquee-line px-2 py-0.5 text-[11px] text-marquee-muted"
              >
                {g}
              </span>
            ))}
          </div>
        </div>
        <div className="text-right font-body">
          <div className="font-mono text-xl text-marquee-amber">{percent}%</div>
          <div className="text-[11px] text-marquee-muted">match</div>
        </div>
      </div>

      <div className="sprocket-divider my-4" />

      <div className="h-1 w-full bg-marquee-line">
        <div
          className="h-1 bg-marquee-amber"
          style={{ width: `${percent}%` }}
        />
      </div>

      <p className="mt-3 text-sm leading-relaxed text-marquee-muted">
        {explanation}
      </p>

      {onRate && (
        <div className="mt-4 flex items-center justify-between border-t border-marquee-line pt-3">
          <span className="text-[11px] uppercase tracking-marquee text-marquee-muted">
            {userRating ? "Your rating" : "Rate this"}
          </span>
          <RatingStars value={userRating} onRate={onRate} size="text-lg" />
        </div>
      )}
    </article>
  );
}
