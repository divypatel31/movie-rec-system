import { useEffect, useRef } from "react";

/**
 * Syncs a YouTube video via YouTube's official IFrame Player API — this
 * embeds YouTube's own player (same as any site with an embedded YouTube
 * video); it never downloads or re-serves the video itself, so it doesn't
 * carry the same copyright concerns actual streaming/redistribution would.
 *
 * Mirrors VideoSync's event contract (player:play/pause/seek, room:state,
 * player:sync) so Room.jsx can swap between the two transparently.
 */
let youtubeApiPromise = null;
function loadYouTubeApi() {
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (youtubeApiPromise) return youtubeApiPromise;
  youtubeApiPromise = new Promise((resolve) => {
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    document.body.appendChild(tag);
    window.onYouTubeIframeAPIReady = () => resolve(window.YT);
  });
  return youtubeApiPromise;
}

export default function YouTubeSync({ socket, videoId }) {
  const containerRef = useRef(null);
  const playerRef = useRef(null);
  const suppressEvents = useRef(false);

  useEffect(() => {
    let destroyed = false;

    loadYouTubeApi().then((YT) => {
      if (destroyed || !containerRef.current) return;

      const player = new YT.Player(containerRef.current, {
        videoId,
        width: "100%",
        height: "100%",
        playerVars: { rel: 0 },
        events: {
          onReady: () => {
            playerRef.current = player;
          },
          onStateChange: (event) => {
            if (suppressEvents.current || !socket) return;
            const time = player.getCurrentTime();
            if (event.data === YT.PlayerState.PLAYING) {
              socket.emit("player:play", { time });
            } else if (event.data === YT.PlayerState.PAUSED) {
              socket.emit("player:pause", { time });
            }
          },
        },
      });
    });

    return () => {
      destroyed = true;
      if (playerRef.current && playerRef.current.destroy) playerRef.current.destroy();
      playerRef.current = null;
    };
  }, [videoId]);

  useEffect(() => {
    if (!socket) return;

    const applyRemote = (fn) => {
      suppressEvents.current = true;
      fn();
      window.setTimeout(() => {
        suppressEvents.current = false;
      }, 400);
    };
    const withPlayer = (fn) => {
      if (playerRef.current) fn(playerRef.current);
    };

    const onRemotePlay = ({ time }) =>
      applyRemote(() =>
        withPlayer((p) => {
          p.seekTo(time, true);
          p.playVideo();
        })
      );
    const onRemotePause = ({ time }) =>
      applyRemote(() =>
        withPlayer((p) => {
          p.seekTo(time, true);
          p.pauseVideo();
        })
      );
    const onRemoteSeek = ({ time }) => applyRemote(() => withPlayer((p) => p.seekTo(time, true)));
    const onRoomState = ({ currentTime, isPlaying }) =>
      applyRemote(() =>
        withPlayer((p) => {
          p.seekTo(currentTime, true);
          if (isPlaying) p.playVideo();
        })
      );
    const onSync = ({ time, isPlaying }) =>
      withPlayer((p) => {
        const drift = Math.abs(p.getCurrentTime() - time);
        if (drift > 1.5) {
          applyRemote(() => {
            p.seekTo(time, true);
            if (isPlaying) p.playVideo();
            else p.pauseVideo();
          });
        }
      });

    socket.on("player:play", onRemotePlay);
    socket.on("player:pause", onRemotePause);
    socket.on("player:seek", onRemoteSeek);
    socket.on("room:state", onRoomState);
    socket.on("player:sync", onSync);

    const heartbeat = window.setInterval(() => socket.emit("player:sync-request"), 5000);

    return () => {
      socket.off("player:play", onRemotePlay);
      socket.off("player:pause", onRemotePause);
      socket.off("player:seek", onRemoteSeek);
      socket.off("room:state", onRoomState);
      socket.off("player:sync", onSync);
      window.clearInterval(heartbeat);
    };
  }, [socket]);

  return (
    <div className="aspect-video w-full overflow-hidden rounded-sm border border-marquee-line bg-black">
      <div ref={containerRef} className="h-full w-full" />
    </div>
  );
}