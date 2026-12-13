import { diceNotation } from "@/multiplayer/format";
import { ColorDot, Panel, PanelTitle } from "@/components/common/layout";
import type { RollEntry } from "@/multiplayer/useRoom";

interface RollLogProps {
  log: RollEntry[];
  events: Record<number, string>;
}

export function RollLog({ log, events }: RollLogProps) {
  return (
    <Panel data-testid="roll-log">
      <PanelTitle>Historique</PanelTitle>
      {log.length === 0 ? (
        <p className="text-sm text-muted-foreground">Rien pour l'instant.</p>
      ) : (
        <ul className="max-h-80 space-y-1 overflow-y-auto pr-1">
          {log.map((roll) => (
            <RollLogItem key={roll.id} roll={roll} events={events} />
          ))}
        </ul>
      )}
    </Panel>
  );
}

function RollLogItem({ roll, events }: { roll: RollEntry; events: Record<number, string> }) {
  return (
    <li className="flex items-center gap-2 text-sm">
      <ColorDot color={roll.color} className="size-2" />
      <span className="max-w-[8rem] truncate font-bold">{roll.playerName}</span>
      <span className="text-muted-foreground">{diceNotation(roll.sides, roll.values?.length)}</span>
      <span className="font-black">{roll.value}</span>
      {roll.values && <span className="truncate text-xs text-muted-foreground">({roll.values.join(", ")})</span>}
      {roll.isMove && (
        <span className="truncate text-xs text-muted-foreground">
          → case {roll.to ?? roll.value} {events[roll.to ?? roll.value] ?? ""}
        </span>
      )}
    </li>
  );
}
