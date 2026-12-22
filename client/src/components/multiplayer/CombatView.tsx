import { useMemo, useState } from "react";
import { Hourglass, Plus, ShieldOff, SkipForward, Swords, UserPlus, X, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SpeedInput } from "@/components/common/SpeedInput";
import { Banner, ColorDot, Panel, PanelHint, PanelTitle } from "@/components/common/layout";
import { effectiveSpeed, previewTurnOrder, type Combatant } from "@/multiplayer/combat";
import type { HostActions, RoomState } from "@/multiplayer/useRoom";

const PREVIEW_STEPS = 8;

interface CombatViewProps {
  state: RoomState;
  myId: string;
  isHost: boolean;
  actions: HostActions;
  onSetMySpeed: (speed: number) => void;
  onSetMyBuff: (buff: number) => void;
}

export function CombatView({ state, myId, isHost, actions, onSetMySpeed, onSetMyBuff }: CombatViewProps) {
  const combat = state.combat;
  const combatants = combat?.combatants ?? [];
  const byId = useMemo(() => new Map(combatants.map((c) => [c.id, c])), [combatants]);
  const upcoming = useMemo(() => previewTurnOrder(combatants, PREVIEW_STEPS), [combatants]);

  if (!combat) return null;

  const current = combat.currentId ? byId.get(combat.currentId) : null;
  const missingPlayers = Object.values(state.players).filter((p) => !byId.has(p.id));

  return (
    <div className="space-y-6" data-testid="combat-view">
      <Banner tone="primary" className="flex flex-col items-center gap-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Swords className="size-4" /> Tour {combat.turnCount}
        </div>
        {current ? (
          <div className="flex items-center gap-2 text-2xl font-black">
            <ColorDot color={current.color ?? "#999"} className="size-4" />
            {current.name}
          </div>
        ) : (
          <p className="text-lg font-bold text-muted-foreground">
            Combat prêt : clique sur « Suivant » pour désigner le premier combattant.
          </p>
        )}
        {isHost && (
          <Button onClick={actions.nextCombatTurn} disabled={upcoming.length === 0}>
            <SkipForward /> Suivant
          </Button>
        )}
        {upcoming.length === 0 && (
          <PanelHint>Aucun combattant n'a de vitesse supérieure à 0 : personne ne peut jouer.</PanelHint>
        )}
      </Banner>

      <div className="grid gap-4 md:grid-cols-2">
        <Panel>
          <PanelTitle icon={<Swords className="size-5 text-primary" />}>Ordre à venir</PanelTitle>
          <ol className="space-y-2">
            {upcoming.map((id, index) => {
              const c = byId.get(id);
              if (!c) return null;
              return (
                <li key={`${id}-${index}`} className="flex items-center gap-2 rounded-xl border-2 border-transparent p-2">
                  <span className="w-5 text-center font-bold text-muted-foreground">{index + 1}</span>
                  <ColorDot color={c.color ?? "#EF4444"} />
                  <span className="flex-1 truncate font-bold">{c.name}</span>
                  <span className="text-xs text-muted-foreground">vit. {effectiveSpeed(c)}</span>
                </li>
              );
            })}
            {upcoming.length === 0 && (
              <li>
                <PanelHint>Pas assez d'informations pour prévoir l'ordre.</PanelHint>
              </li>
            )}
          </ol>
        </Panel>

        <Panel>
          <div className="flex items-center justify-between">
            <PanelTitle>Combattants</PanelTitle>
            {isHost && (
              <Button variant="ghost" size="sm" onClick={actions.endCombat}>
                <ShieldOff /> Terminer le combat
              </Button>
            )}
          </div>

          <ul className="space-y-2">
            {combatants.map((c) => (
              <CombatantRow
                key={c.id}
                combatant={c}
                canEdit={isHost || c.id === myId}
                canRemove={isHost}
                onSetSpeed={(speed) => (c.id === myId ? onSetMySpeed(speed) : actions.setCombatantSpeed(c.id, speed))}
                onSetBuff={(buff) => (c.id === myId ? onSetMyBuff(buff) : actions.setCombatantBuff(c.id, buff))}
                onRemove={() => actions.removeCombatant(c.id)}
              />
            ))}
          </ul>
          <PanelHint>
            Un buff s'applique au début du prochain tour du combattant (tout de suite si c'est son tour).
          </PanelHint>

          {isHost && (
            <>
              {missingPlayers.length > 0 && (
                <div className="flex flex-wrap gap-2 border-t border-border pt-2">
                  {missingPlayers.map((p) => (
                    <Button key={p.id} variant="outline" size="sm" onClick={() => actions.addPlayerToCombat(p.id)}>
                      <UserPlus /> {p.name}
                    </Button>
                  ))}
                </div>
              )}
              <AddEnemyForm onAdd={actions.addEnemy} />
            </>
          )}
        </Panel>
      </div>
    </div>
  );
}

function formatSigned(n: number): string {
  return n > 0 ? `+${n}` : String(n);
}

function CombatantRow({
  combatant,
  canEdit,
  canRemove,
  onSetSpeed,
  onSetBuff,
  onRemove,
}: {
  combatant: Combatant;
  canEdit: boolean;
  canRemove: boolean;
  onSetSpeed: (speed: number) => void;
  onSetBuff: (buff: number) => void;
  onRemove: () => void;
}) {
  const { speed, buff, pendingBuff } = combatant;
  const shownBuff = pendingBuff ?? buff;

  return (
    <li className="space-y-2 rounded-xl border-2 border-border p-2">
      <div className="flex items-center gap-2">
        <ColorDot color={combatant.color ?? (combatant.kind === "enemy" ? "#EF4444" : "#999")} />
        <span className="flex-1 truncate font-bold">
          {combatant.name}
          <span className="ml-1 text-xs font-normal text-muted-foreground">
            {combatant.kind === "enemy" ? "ennemi" : "joueur"}
          </span>
        </span>
        <span className="whitespace-nowrap text-sm font-bold" title="Vitesse effective">
          = {effectiveSpeed(combatant)}
        </span>
        {canRemove && (
          <Button variant="ghost" size="icon" className="size-7" title="Retirer du combat" onClick={onRemove}>
            <X />
          </Button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <span>Vit.</span>
        {canEdit ? (
          <SpeedInput value={speed} onCommit={onSetSpeed} title="Vitesse de base" className="w-20" />
        ) : (
          <span className="text-sm text-foreground">{speed}</span>
        )}
        <Zap className="size-3 text-primary" />
        <span>Buff</span>
        {canEdit ? (
          <SpeedInput value={shownBuff} onCommit={onSetBuff} signed title="Buff de vitesse" className="w-20" />
        ) : (
          <span className="text-sm text-foreground">{formatSigned(shownBuff)}</span>
        )}
      </div>

      {pendingBuff !== null && (
        <PanelHint className="flex items-center gap-1 text-primary">
          <Hourglass className="size-3" />
          Buff actuel {formatSigned(buff)} → {formatSigned(pendingBuff)} à son prochain tour
        </PanelHint>
      )}
    </li>
  );
}

function AddEnemyForm({ onAdd }: { onAdd: (name: string, speed: number) => void }) {
  const [name, setName] = useState("");
  const [speed, setSpeed] = useState("");

  const submit = () => {
    const speedNum = Number(speed);
    if (!name.trim() || !Number.isFinite(speedNum)) return;
    onAdd(name, speedNum);
    setName("");
    setSpeed("");
  };

  return (
    <div className="flex items-center gap-2 border-t border-border pt-2">
      <Input placeholder="Nom de l'ennemi" value={name} onChange={(e) => setName(e.target.value)} className="flex-1" />
      <Input
        type="number"
        min={0}
        placeholder="Vit."
        value={speed}
        onChange={(e) => setSpeed(e.target.value)}
        className="w-20"
      />
      <Button size="sm" onClick={submit} disabled={!name.trim() || speed === ""}>
        <Plus /> Ajouter
      </Button>
    </div>
  );
}
