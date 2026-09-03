import { useEffect, useRef, useState } from "react";

const EMOJIS = ["❤️", "😂", "😮", "👏", "🔥"];

export default function ReactionBar({ socket }) {
  const [floaters, setFloaters] = useState([]);
  const idRef = useRef(0);

  useEffect(() => {
    if (!socket) return;
    const onReaction = ({ emoji }) => {
      const id = idRef.current++;
      const left = 8 + Math.random() * 84;
      setFloaters((prev) => [...prev, { id, emoji, left }]);
      window.setTimeout(() => {
        setFloaters((prev) => prev.filter((f) => f.id !== id));
      }, 1600);
    };
    socket.on("reaction:receive", onReaction);
    return () => socket.off("reaction:receive", onReaction);
  }, [socket]);

  return (
    <div className="relative mt-3">
      <div className="pointer-events-none absolute -top-36 left-0 h-36 w-full overflow-hidden">
        {floaters.map((f) => (
          <span
            key={f.id}
            className="floating-reaction absolute bottom-0 text-2xl"
            style={{ left: `${f.left}%` }}
          >
            {f.emoji}
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        {EMOJIS.map((emoji) => (
          <button
            key={emoji}
            type="button"
            onClick={() => socket?.emit("reaction:send", { emoji })}
            className="rounded-sm border border-marquee-line bg-marquee-surface px-3 py-2 text-lg hover:border-marquee-amber"
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
}
