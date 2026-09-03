import { useEffect, useRef } from "react";

/**
 * Wraps a plain <video> element and keeps it in sync with the room.
 *
 * Local play/pause/seek events are emitted to the server. Remote events
 * (from other viewers, or the server's own drift-correction heartbeat) are
 * applied with `suppressEvents` held true briefly, so applying a remote
 * change doesn't immediately re-emit it as if it were a local action —
 * that's what would otherwise cause an infinite echo between clients.
 */
export default function VideoSync({ socket, videoUrl, onError }) {
  const videoRef = useRef(null);
  const suppressEvents = useRef(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !socket) return;

    const applyRemote = (fn) => {
      suppressEvents.current = true;
      fn();
      window.setTimeout(() => {
        suppressEvents.current = false;
      }, 200);
    };

    const onLocalPlay = () => {
      if (suppressEvents.current) return;
      socket.emit("player:play", { time: video.currentTime });
    };
    const onLocalPause = () => {
      if (suppressEvents.current) return;
      socket.emit("player:pause", { time: video.currentTime });
    };
    const onLocalSeeked = () => {
      if (suppressEvents.current) return;
      socket.emit("player:seek", { time: video.currentTime });
    };

    video.addEventListener("play", onLocalPlay);
    video.addEventListener("pause", onLocalPause);
    video.addEventListener("seeked", onLocalSeeked);

    const onVideoError = () => {
      onError?.(
        "This link isn't a playable video — use a direct video file URL (.mp4 etc.) or a YouTube link."
      );
    };
    video.addEventListener("error", onVideoError);

    const onRemotePlay = ({ time }) =>
      applyRemote(() => {
        video.currentTime = time;
        video.play().catch(() => {});
      });
    const onRemotePause = ({ time }) =>
      applyRemote(() => {
        video.currentTime = time;
        video.pause();
      });
    const onRemoteSeek = ({ time }) =>
      applyRemote(() => {
        video.currentTime = time;
      });
    const onRoomState = ({ currentTime, isPlaying }) =>
      applyRemote(() => {
        video.currentTime = currentTime;
        if (isPlaying) video.play().catch(() => {});
      });
    // Drift correction: only nudge if off by more than 1.5s, so ordinary
    // network jitter never causes a visible jump.
    const onSync = ({ time, isPlaying }) => {
      const drift = Math.abs(video.currentTime - time);
      if (drift > 1.5) {
        applyRemote(() => {
          video.currentTime = time;
          if (isPlaying) video.play().catch(() => {});
          else video.pause();
        });
      }
    };

    socket.on("player:play", onRemotePlay);
    socket.on("player:pause", onRemotePause);
    socket.on("player:seek", onRemoteSeek);
    socket.on("room:state", onRoomState);
    socket.on("player:sync", onSync);

    const heartbeat = window.setInterval(() => socket.emit("player:sync-request"), 5000);

    return () => {
      video.removeEventListener("play", onLocalPlay);
      video.removeEventListener("pause", onLocalPause);
      video.removeEventListener("seeked", onLocalSeeked);
      video.removeEventListener("error", onVideoError);
      socket.off("player:play", onRemotePlay);
      socket.off("player:pause", onRemotePause);
      socket.off("player:seek", onRemoteSeek);
      socket.off("room:state", onRoomState);
      socket.off("player:sync", onSync);
      window.clearInterval(heartbeat);
    };
  }, [socket]);

  return (
    <video
      key={videoUrl}
      ref={videoRef}
      src={videoUrl}
      controls
      className="aspect-video w-full rounded-sm border border-marquee-line bg-black"
    />
  );
}