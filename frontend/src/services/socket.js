import { io } from "socket.io-client";

const WATCH_PARTY_URL = import.meta.env.VITE_WATCH_PARTY_URL || "http://localhost:6000";

export function createPartySocket() {
  return io(WATCH_PARTY_URL, { autoConnect: false });
}