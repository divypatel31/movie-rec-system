import { useState } from "react";
import { useNavigate } from "react-router-dom";

function randomRoomCode() {
  return Math.random().toString(36).slice(2, 7).toUpperCase();
}

export default function WatchPartyLobby() {
  const [username, setUsername] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const navigate = useNavigate();

  const enterRoom = (code) => {
    const name = username.trim() || `Guest${Math.floor(100 + Math.random() * 900)}`;
    navigate(`/watch-party/${code}?username=${encodeURIComponent(name)}`);
  };

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="font-display text-5xl leading-none tracking-marquee sm:text-6xl">
        Watch <span className="text-marquee-amber">together</span>.
      </h1>
      <p className="mt-4 text-sm text-marquee-muted">
        Start a room, share the code, and press play at the same time — every
        pause, seek, and reaction syncs live for everyone in the room. Bring
        a direct video link you have the right to share; a demo clip is
        loaded by default so you can try it immediately.
      </p>

      <div className="mt-8 flex flex-col gap-4">
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Your display name"
          className="rounded-sm border border-marquee-line bg-marquee-surface px-4 py-3 text-sm placeholder:text-marquee-muted focus:border-marquee-amber focus:outline-none"
        />

        <button
          type="button"
          onClick={() => enterRoom(randomRoomCode())}
          className="rounded-sm bg-marquee-amber px-6 py-3 text-sm font-semibold text-marquee-bg hover:opacity-90"
        >
          Start a new room
        </button>

        <div className="flex items-center gap-3 text-xs text-marquee-muted">
          <div className="h-px flex-1 bg-marquee-line" />
          or join one
          <div className="h-px flex-1 bg-marquee-line" />
        </div>

        <div className="flex gap-2">
          <input
            value={roomCode}
            onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
            placeholder="Room code, e.g. 7F3K2"
            className="flex-1 rounded-sm border border-marquee-line bg-marquee-surface px-4 py-3 text-sm placeholder:text-marquee-muted focus:border-marquee-amber focus:outline-none"
          />
          <button
            type="button"
            onClick={() => roomCode.trim() && enterRoom(roomCode.trim())}
            className="rounded-sm border border-marquee-line px-6 py-3 text-sm font-semibold text-marquee-text hover:border-marquee-amber hover:text-marquee-amber"
          >
            Join
          </button>
        </div>
      </div>
    </div>
  );
}
