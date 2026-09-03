import { useState } from "react";

export default function RatingStars({ value = 0, onRate, size = "text-xl" }) {
  const [hovered, setHovered] = useState(0);

  return (
    <div className="flex gap-0.5" onMouseLeave={() => setHovered(0)}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= (hovered || value);
        return (
          <button
            key={star}
            type="button"
            onMouseEnter={() => setHovered(star)}
            onClick={() => onRate(star)}
            className={`${size} leading-none transition-colors ${
              filled ? "text-marquee-amber" : "text-marquee-line"
            } hover:text-marquee-amber`}
            aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
          >
            ★
          </button>
        );
      })}
    </div>
  );
}
