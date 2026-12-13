import { Dice } from "@/components/dice/Dice";
import { RollArea } from "@/components/dice/RollArea";
import { MoveRollButton } from "@/components/dice/MoveRollButton";
import { QuickRolls } from "@/components/dice/QuickRolls";
import { CustomRollInput } from "@/components/dice/CustomRollInput";
import { MultiDiceRoller } from "@/components/dice/MultiDiceRoller";
import type { RollEntry } from "@/multiplayer/useRoom";

interface RollPanelProps {
  moveSides: number;
  isMyTurn: boolean;
  hasAvailableFaces: boolean;
  canAct: boolean;
  isRolling: boolean;
  diceColor?: string;
  lastRoll: RollEntry | null;
  myId: string;
  onRoll: (sides: number, count?: number) => void;
  onMoveRoll: () => void;
}

export function RollPanel({
  moveSides,
  isMyTurn,
  hasAvailableFaces,
  canAct,
  isRolling,
  diceColor,
  lastRoll,
  myId,
  onRoll,
  onMoveRoll,
}: RollPanelProps) {
  const locked = !canAct || isRolling;
  const myMultiResults = lastRoll?.values && lastRoll.playerId === myId ? lastRoll.values : null;
  const moveHint = !hasAvailableFaces
    ? "Toutes les cases sont dans ta liste noire : retires-en au moins une pour avancer."
    : !isMyTurn
      ? "Attends ton tour pour te déplacer. Les autres dés sont libres."
      : undefined;

  return (
    <RollArea>
      <Dice value={lastRoll?.value ?? null} rolling={isRolling} color={diceColor} />
      <MoveRollButton
        sides={moveSides}
        disabled={locked || !isMyTurn || !hasAvailableFaces}
        hint={moveHint}
        hintTone={hasAvailableFaces ? "muted" : "primary"}
        onRoll={onMoveRoll}
      />
      <QuickRolls disabled={locked} onRoll={onRoll} />
      <CustomRollInput disabled={locked} onRoll={onRoll} />
      <MultiDiceRoller results={myMultiResults} disabled={locked} onRoll={(count, sides) => onRoll(sides, count)} />
    </RollArea>
  );
}
