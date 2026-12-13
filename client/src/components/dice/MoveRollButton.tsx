import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface MoveRollButtonProps {
  sides: number;
  label?: string;
  disabled?: boolean;
  hint?: ReactNode;
  hintTone?: "primary" | "muted";
  onRoll: () => void;
}

export function MoveRollButton({ sides, label = "Déplacement", disabled, hint, hintTone = "muted", onRoll }: MoveRollButtonProps) {
  return (
    <div className="w-full max-w-md space-y-2">
      <Button size="lg" className="h-16 w-full text-xl shadow-lg" onClick={onRoll} disabled={disabled} data-testid="move-roll">
        Roll {sides} ({label})
      </Button>
      {hint && (
        <p className={cn("text-center text-sm", hintTone === "primary" ? "text-primary" : "text-muted-foreground")}>{hint}</p>
      )}
    </div>
  );
}
