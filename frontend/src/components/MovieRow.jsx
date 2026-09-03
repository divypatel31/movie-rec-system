import PosterCard from "./PosterCard.jsx";

export default function MovieRow({ title, items, ranked, onSelect, onWatchParty }) {
  if (!items || items.length === 0) return null;

  return (
    <section className="mt-10">
      <h2 className="mb-3 font-display text-2xl tracking-marquee">{title}</h2>
      <div className="flex gap-5 overflow-x-auto pb-2 pl-2">
        {items.map((m, i) => (
          <PosterCard
            key={m.movieId}
            title={m.title}
            genres={m.genres}
            rank={ranked ? i + 1 : null}
            onClick={() => onSelect(m)}
            onWatchParty={onWatchParty ? () => onWatchParty(m) : null}
          />
        ))}
      </div>
    </section>
  );
}
