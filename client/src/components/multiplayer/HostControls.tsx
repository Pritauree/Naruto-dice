import { SkipForward, Swords } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import { PanelHint } from "@/components/common/layout";
import { ResetButton } from "@/components/dice/ResetButton";
import { boards } from "@/data/boards";
import type { HostActions } from "@/multiplayer/useRoom";

interface HostControlsProps {
  boardId: string;
  locked: boolean;
  actions: HostActions;
}

export function HostControls({ boardId, locked, actions }: HostControlsProps) {
  return (
    <div className="space-y-2 border-t border-border pt-2">
      <NativeSelect
        value={boardId}
        onChange={(e) => actions.setBoard(e.target.value)}
        disabled={locked}
        className="w-full"
        data-testid="board-select"
      >
        {boards.map((b) => (
          <option key={b.id} value={b.id}>
            {b.label} ({b.sides} cases)
          </option>
        ))}
      </NativeSelect>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" size="sm" onClick={actions.skip} disabled={locked}>
          <SkipForward /> Passer le tour
        </Button>
        <ResetButton onClick={actions.reset} disabled={locked} />
      </div>
      <Button variant="outline" size="sm" className="w-full" onClick={actions.startCombat}>
        <Swords /> Lancer un combat
      </Button>
      <PanelHint>Tu es l'hôte : garde cette page ouverte, sinon la partie s'arrête pour les autres.</PanelHint>
    </div>
  );
}
