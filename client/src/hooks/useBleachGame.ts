import { useEffect, useMemo, useState } from "react";
import { bleachTiers, defaultBleachTierId } from "@/data/bleachTiers";
import { useSoloDice } from "@/hooks/useSoloDice";
import { range, rollDie } from "@/lib/dice";

export const BLEACH_ACCENT = "#DC2626";
const MULTI_ROLL_DURATION_MS = 600;

export function useBleachGame() {
  const [tierId, setTierId] = useState(defaultBleachTierId);
  const [blacklist, setBlacklist] = useState<number[]>([]);
  const [multiResults, setMultiResults] = useState<number[] | null>(null);
  const [isMultiRolling, setIsMultiRolling] = useState(false);

  const tier = useMemo(() => bleachTiers.find((t) => t.id === tierId) ?? bleachTiers[0], [tierId]);
  const cells = useMemo(() => range(tier.diceSides), [tier.diceSides]);
  const availableFaces = useMemo(() => cells.filter((n) => !blacklist.includes(n)), [cells, blacklist]);

  const dice = useSoloDice({ moveSides: tier.diceSides, accent: BLEACH_ACCENT, moveFaces: availableFaces });

  useEffect(() => {
    dice.reset();
    setBlacklist([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tierId]);

  const multiRoll = (count: number, sides: number) => {
    if (isMultiRolling) return;
    setIsMultiRolling(true);
    setMultiResults(null);
    setTimeout(() => {
      setMultiResults(Array.from({ length: count }, () => rollDie(sides)));
      setIsMultiRolling(false);
    }, MULTI_ROLL_DURATION_MS);
  };

  const toggleBlacklist = (n: number) => {
    setBlacklist((prev) => (prev.includes(n) ? prev.filter((v) => v !== n) : [...prev, n]));
  };

  return {
    ...dice,
    tierId,
    setTierId,
    tier,
    cells,
    blacklist,
    availableFaces,
    toggleBlacklist,
    clearBlacklist: () => setBlacklist([]),
    multiResults,
    isMultiRolling,
    multiRoll,
  };
}
