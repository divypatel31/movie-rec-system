import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { createPartySocket } from "../services/socket.js";
import VideoSync from "../components/VideoSync.jsx";
import YouTubeSync from "../components/YouTubeSync.jsx";
import ChatPanel from "../components/ChatPanel.jsx";
import ReactionBar from "../components/ReactionBar.jsx";
import PresenceBar from "../components/PresenceBar.jsx";
import { getYouTubeId } from "../utils/youtube.js";

export default function Room() {
  const { roomId } = useParams();
  const [searchParams] = useSearchParams();
  const username = searchParams.get("username") || "Guest";

  const [socket, setSocket] = useState(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [users, setUsers] = useState([]);
  const [urlInput, setUrlInput] = useState("");
  const [connectionError, setConnectionError] = useState(false);
  const [videoError, setVideoError] = useState("");

  useEffect(() => {
    const s = createPartySocket();
    s.connect();
    s.emit("room:join", { roomId, username });

    s.on("connect", () => setConnectionError(false));
    s.on("connect_error", () => setConnectionError(true));

    s.on("room:state", (state) => {
      setVideoUrl(state.videoUrl);
      setUsers(state.users);
    });
    s.on("room:users", setUsers);
    s.on("room:video-changed", ({ url }) => {
      setVideoUrl(url);
      setVideoError("");
    });

    setSocket(s);

    return () => {
      s.disconnect();
      setSocket(null);
    };
  }, [roomId, username]);

  const handleSetVideo = (e) => {
    e.preventDefault();
    if (!urlInput.trim() || !socket) return;
    socket.emit("room:set-video", { url: urlInput.trim() });
    setUrlInput("");
    setVideoError("");
  };

  const youtubeId = getYouTubeId(videoUrl);

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/watch-party" className="text-xs text-marquee-muted hover:text-marquee-amber">
            &larr; Leave party
          </Link>
          <h2 className="mt-2 font-display text-3xl tracking-marquee">
            Room <span className="text-marquee-amber">{roomId}</span>
          </h2>
        </div>
        <PresenceBar users={users} />
      </div>

      {connectionError && (
        <p className="mt-4 rounded-sm border border-marquee-rust/40 bg-marquee-rust/10 p-3 text-sm text-marquee-rust">
          Can't reach the watch party server. Make sure{" "}
          <code className="font-mono">watch-party-service</code> is running
          (default: <code className="font-mono">http://localhost:7070</code>).
        </p>
      )}

      {videoError && (
        <p className="mt-4 rounded-sm border border-marquee-rust/40 bg-marquee-rust/10 p-3 text-sm text-marquee-rust">
          {videoError}
        </p>
      )}

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr]">
        <div>
          {videoUrl ? (
            youtubeId ? (
              <YouTubeSync socket={socket} videoId={youtubeId} />
            ) : (
              <VideoSync socket={socket} videoUrl={videoUrl} onError={setVideoError} />
            )
          ) : (
            <div className="flex aspect-video items-center justify-center rounded-sm border border-marquee-line bg-marquee-surface text-sm text-marquee-muted">
              Connecting…
            </div>
          )}

          <form onSubmit={handleSetVideo} className="mt-3 flex gap-2">
            <input
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="Paste a YouTube link or a direct video URL"
              className="flex-1 rounded-sm border border-marquee-line bg-marquee-surface px-3 py-2 text-sm placeholder:text-marquee-muted focus:border-marquee-amber focus:outline-none"
            />
            <button className="rounded-sm bg-marquee-amber px-4 py-2 text-sm font-semibold text-marquee-bg hover:opacity-90">
              Set video
            </button>
          </form>

          <ReactionBar socket={socket} />
        </div>

        <ChatPanel socket={socket} />
      </div>
    </div>
  );
}