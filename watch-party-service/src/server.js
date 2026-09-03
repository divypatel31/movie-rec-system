/**
 * watch-party-service — real-time "watch together" rooms.
 *
 * Deliberately separate from backend-main: this service knows nothing about
 * recommendations, ratings, or users beyond a display name. It owns exactly
 * one job — keep a room of viewers in sync — the same decoupling principle
 * as ml-microservice.
 *
 * Sync strategy: play/pause/seek are broadcast immediately for responsiveness,
 * plus every client polls a lightweight `player:sync-request` heartbeat every
 * few seconds. The server answers with its authoritative estimated time, and
 * the client only corrects if drift exceeds ~1.5s — small network jitter
 * never causes a visible jump, only genuine drift does. That's what keeps it
 * feeling smooth instead of stuttery.
 *
 * Room state lives in memory only — rooms disappear when the last viewer
 * leaves. No accounts, no persistence, nothing to clean up.
 */
const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const PORT = process.env.PORT || 7070;
const DEMO_VIDEO_URL =
  "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

const AVATAR_COLORS = ["#E8A33D", "#C65D42", "#4E8B8B", "#7C9A5C", "#8B6FB0", "#C97BA0"];

const app = express();
app.use(cors());

const rooms = new Map();
// roomId -> { videoUrl, currentTime, isPlaying, lastUpdate, users: Map(socketId -> {username, color}) }

function getRoom(roomId) {
  if (!rooms.has(roomId)) {
    rooms.set(roomId, {
      videoUrl: DEMO_VIDEO_URL,
      currentTime: 0,
      isPlaying: false,
      lastUpdate: Date.now(),
      users: new Map(),
    });
  }
  return rooms.get(roomId);
}

function presenceList(room) {
  return Array.from(room.users.values());
}

function estimatedTime(room) {
  if (!room.isPlaying) return room.currentTime;
  const elapsedSeconds = (Date.now() - room.lastUpdate) / 1000;
  return room.currentTime + elapsedSeconds;
}

app.get("/health", (req, res) => {
  res.json({ status: "ok", activeRooms: rooms.size });
});

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

io.on("connection", (socket) => {
  let currentRoomId = null;

  socket.on("room:join", ({ roomId, username }) => {
    if (!roomId) return;
    currentRoomId = roomId;
    const room = getRoom(roomId);
    const color = AVATAR_COLORS[room.users.size % AVATAR_COLORS.length];
    const displayName = (username || "").trim() || `Guest${room.users.size + 1}`;
    room.users.set(socket.id, { username: displayName, color });
    socket.join(roomId);

    socket.emit("room:state", {
      videoUrl: room.videoUrl,
      currentTime: estimatedTime(room),
      isPlaying: room.isPlaying,
      users: presenceList(room),
    });

    io.to(roomId).emit("room:users", presenceList(room));
    socket.to(roomId).emit("chat:message", {
      system: true,
      text: `${displayName} joined`,
      at: Date.now(),
    });
  });

  socket.on("player:play", ({ time }) => {
    if (!currentRoomId) return;
    const room = getRoom(currentRoomId);
    room.isPlaying = true;
    room.currentTime = time;
    room.lastUpdate = Date.now();
    socket.to(currentRoomId).emit("player:play", { time });
  });

  socket.on("player:pause", ({ time }) => {
    if (!currentRoomId) return;
    const room = getRoom(currentRoomId);
    room.isPlaying = false;
    room.currentTime = time;
    room.lastUpdate = Date.now();
    socket.to(currentRoomId).emit("player:pause", { time });
  });

  socket.on("player:seek", ({ time }) => {
    if (!currentRoomId) return;
    const room = getRoom(currentRoomId);
    room.currentTime = time;
    room.lastUpdate = Date.now();
    socket.to(currentRoomId).emit("player:seek", { time });
  });

  socket.on("player:sync-request", () => {
    if (!currentRoomId) return;
    const room = getRoom(currentRoomId);
    socket.emit("player:sync", { time: estimatedTime(room), isPlaying: room.isPlaying });
  });

  socket.on("room:set-video", ({ url }) => {
    if (!currentRoomId || !url) return;
    const room = getRoom(currentRoomId);
    room.videoUrl = url;
    room.currentTime = 0;
    room.isPlaying = false;
    room.lastUpdate = Date.now();
    io.to(currentRoomId).emit("room:video-changed", { url });
  });

  socket.on("chat:message", ({ text }) => {
    if (!currentRoomId || !text || !text.trim()) return;
    const room = getRoom(currentRoomId);
    const user = room.users.get(socket.id);
    io.to(currentRoomId).emit("chat:message", {
      username: user ? user.username : "Guest",
      color: user ? user.color : "#E8A33D",
      text: text.slice(0, 500),
      at: Date.now(),
    });
  });

  socket.on("reaction:send", ({ emoji }) => {
    if (!currentRoomId || !emoji) return;
    const room = getRoom(currentRoomId);
    const user = room.users.get(socket.id);
    io.to(currentRoomId).emit("reaction:receive", {
      emoji,
      username: user ? user.username : "Guest",
    });
  });

  socket.on("disconnect", () => {
    if (!currentRoomId) return;
    const room = rooms.get(currentRoomId);
    if (!room) return;
    const user = room.users.get(socket.id);
    room.users.delete(socket.id);
    io.to(currentRoomId).emit("room:users", presenceList(room));
    if (user) {
      io.to(currentRoomId).emit("chat:message", {
        system: true,
        text: `${user.username} left`,
        at: Date.now(),
      });
    }
    if (room.users.size === 0) rooms.delete(currentRoomId);
  });
});

server.listen(PORT, () => {
  console.log(`watch-party-service listening on http://localhost:${PORT}`);
});
