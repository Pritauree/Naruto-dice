import type { ReactNode } from "react";
import { Dice } from "@/components/dice/Dice";
import { RollArea } from "@/components/dice/RollArea";
import { MoveRollButton } from "@/components/dice/MoveRollButton";
import { QuickRolls } from "@/components/dice/QuickRolls";
import { CustomRollInput } from "@/components/dice/CustomRollInput";

interface SoloRollAreaProps {
  rollValue: number | null;
  isRolling: boolean;
  accent: string;
  moveSides: number;
  moveLabel?: string;
  moveDisabled?: boolean;
  moveHint?: ReactNode;
  onRoll: (sides: number) => void;
  children?: ReactNode;
}

export function SoloRollArea({
  rollValue,
  isRolling,
  accent,
  moveSides,
  moveLabel,
  moveDisabled,
  moveHint,
  onRoll,
  children,
}: SoloRollAreaProps) {
  return (
    <RollArea>
      <Dice value={rollValue} rolling={isRolling} color={accent} />
      <MoveRollButton
        sides={moveSides}
        label={moveLabel}
        disabled={isRolling || moveDisabled}
        hint={moveHint}
        hintTone="primary"
        onRoll={() => onRoll(moveSides)}
      />
      <QuickRolls disabled={isRolling} onRoll={onRoll} />
      <CustomRollInput disabled={isRolling} onRoll={onRoll} />
      {children}
    </RollArea>
  );
}
