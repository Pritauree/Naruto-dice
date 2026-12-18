import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface EndTurnButtonProps {
  /** Le joueur local a la main. */
  isMyTurn: boolean;
  /** Le dé de déplacement a déjà été lancé ce tour-ci. */
  turnRolled: boolean;
  disabled?: boolean;
  onEndTurn: () => void;
}

export function EndTurnButton({ isMyTurn, turnRolled, disabled, onEndTurn }: EndTurnButtonProps) {
  if (!isMyTurn) return null;

  const ready = turnRolled && !disabled;

  return (
    <div className="w-full max-w-md space-y-2">
      <Button
        size="lg"
        variant={ready ? "default" : "outline"}
        className={cn("h-14 w-full text-lg transition-shadow", ready && "shadow-lg ring-2 ring-primary/40")}
        onClick={onEndTurn}
        disabled={disabled}
        data-testid="end-turn"
      >
        <CheckCircle2 /> Fin de tour
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        {turnRolled
          ? "Tu as avancé : clique pour passer la main au joueur suivant."
          : "Tu peux terminer ton tour sans avancer si tu le souhaites."}
      </p>
    </div>
  );
}
