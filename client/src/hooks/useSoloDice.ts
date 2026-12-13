import { useState } from "react";
import confetti from "canvas-confetti";
import { range, rollDie } from "@/lib/dice";

const ROLL_DURATION_MS = 600;

interface SoloDiceOptions {
  moveSides: number;
  accent: string;
  moveFaces?: number[];
}

export function useSoloDice({ moveSides, accent, moveFaces }: SoloDiceOptions) {
  const [position, setPosition] = useState(1);
  const [isRolling, setIsRolling] = useState(false);
  const [rollValue, setRollValue] = useState<number | null>(null);
  const [lastSides, setLastSides] = useState(0);
  const faces = moveFaces ?? range(moveSides);

  const roll = (sides: number) => {
    if (isRolling) return;
    const isMove = sides === moveSides;
    if (isMove && faces.length === 0) return;

    setIsRolling(true);
    setLastSides(sides);

    setTimeout(() => {
      const value = isMove ? faces[Math.floor(Math.random() * faces.length)] : rollDie(sides);
      setRollValue(value);
      setIsRolling(false);

      if (isMove) {
        setPosition(value);
        if (value === moveSides) {
          confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 }, colors: [accent, "#FFFFFF"] });
        }
      }
    }, ROLL_DURATION_MS);
  };

  const reset = () => {
    setPosition(1);
    setRollValue(null);
    setLastSides(0);
  };

  const showEvent = lastSides === moveSides && rollValue !== null && !isRolling;

  return { position, isRolling, rollValue, showEvent, roll, reset };
}
