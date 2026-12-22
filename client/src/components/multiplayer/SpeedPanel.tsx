import { Zap } from "lucide-react";
import { SpeedInput } from "@/components/common/SpeedInput";
import { Panel, PanelHint, PanelTitle } from "@/components/common/layout";

interface SpeedPanelProps {
  speed: number;
  onChange: (speed: number) => void;
  disabled?: boolean;
}

export function SpeedPanel({ speed, onChange, disabled }: SpeedPanelProps) {
  return (
    <Panel data-testid="speed-panel">
      <PanelTitle icon={<Zap className="size-5 text-primary" />}>Ma vitesse</PanelTitle>
      <div className="flex items-center gap-3">
        <SpeedInput value={speed} onCommit={onChange} className="h-12 w-24 text-xl font-bold" />
        <PanelHint className="flex-1">
          Utilisée pour l'ordre de jeu en combat. Valide avec Entrée ou en quittant le champ.
        </PanelHint>
      </div>
      {disabled && <PanelHint>Connexion au salon en cours…</PanelHint>}
    </Panel>
  );
}
