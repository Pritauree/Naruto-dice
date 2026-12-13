import { useEffect, useState } from "react";
import { getSavedName } from "@/multiplayer/playerName";

export function usePlayerName(fallback: string) {
  const [name, setName] = useState(fallback);
  useEffect(() => {
    const saved = getSavedName();
    if (saved) setName(saved);
  }, []);
  return name;
}
