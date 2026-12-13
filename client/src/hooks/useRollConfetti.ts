import { useEffect, useRef } from "react";
import confetti from "canvas-confetti";
import type { RollEntry } from "@/multiplayer/useRoom";

export function useRollConfetti(lastRoll: RollEntry | null | undefined) {
  const seenFirst = useRef(false);

  useEffect(() => {
    if (!lastRoll) return;
    if (!seenFirst.current) {
      seenFirst.current = true;
      return;
    }
    if (lastRoll.isMove && lastRoll.reachedEnd) {
      confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 }, colors: [lastRoll.color, "#FFFFFF"] });
    }
  }, [lastRoll?.id]);
}
