const MODES = [
  { id: "hybrid", label: "Hybrid", hint: "taste + content, blended" },
  { id: "content", label: "Content-based", hint: "similar movies" },
  { id: "collaborative", label: "Collaborative", hint: "viewers like you" },
];

export default function ModeToggle({ value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {MODES.map((mode) => {
        const active = value === mode.id;
        return (
          <button
            key={mode.id}
            type="button"
            onClick={() => onChange(mode.id)}
            className={[
              "rounded-sm border px-4 py-2 text-left transition-colors",
              active
                ? "border-marquee-amber bg-marquee-amber/10 text-marquee-amber"
                : "border-marquee-line bg-marquee-surface text-marquee-muted hover:text-marquee-text",
            ].join(" ")}
          >
            <div className="font-body text-sm font-semibold">{mode.label}</div>
            <div className="text-xs opacity-80">{mode.hint}</div>
          </button>
        );
      })}
    </div>
  );
}
