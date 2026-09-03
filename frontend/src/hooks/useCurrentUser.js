import { useState } from "react";

const STORAGE_KEY = "reel:userId";

/**
 * A lightweight anonymous identity so rating a movie means something without
 * requiring signup. The id is generated once per browser and persisted in
 * localStorage — deliberately in the 100-999 range so it never collides
 * with the bundled sample users (1-8), which stay available for demoing
 * collaborative/hybrid recommendations against a pre-populated taste graph.
 */
function getOrCreateUserId() {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored) return Number(stored);
  const generated = 100 + Math.floor(Math.random() * 900);
  window.localStorage.setItem(STORAGE_KEY, String(generated));
  return generated;
}

export function useCurrentUser() {
  const [userId, setUserIdState] = useState(getOrCreateUserId);

  const setUserId = (id) => {
    window.localStorage.setItem(STORAGE_KEY, String(id));
    setUserIdState(Number(id));
  };

  return { userId, setUserId };
}
