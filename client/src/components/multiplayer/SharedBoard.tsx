import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { getBoard } from "@/data/boards";
import { BoardFrame } from "@/components/dice/BoardFrame";
import { range } from "@/lib/dice";
import type { Player, RoomState } from "@/multiplayer/useRoom";

interface SharedBoardProps {
  state: RoomState;
  myId: string;
  myBlacklist: number[];
}

export function SharedBoard({ state, myId, myBlacklist }: SharedBoardProps) {
  const board = getBoard(state.boardId);
  const cells = range(board.sides);
  const playersByCell = groupPlayersByCell(state);
  const current = state.currentPlayerId ? state.players[state.currentPlayerId] : null;

  return (
    <BoardFrame className="grid-cols-3 sm:grid-cols-4 md:grid-cols-6" data-testid="board">
        {cells.map((cell) => (
          <BoardCell
            key={cell}
            cell={cell}
            eventLabel={board.events[cell]}
            players={playersByCell.get(cell) ?? []}
            current={current?.position === cell ? current : null}
            isBlacklisted={myBlacklist.includes(cell)}
            myId={myId}
            currentId={state.currentPlayerId}
          />
        ))}
    </BoardFrame>
  );
}

function groupPlayersByCell(state: RoomState): Map<number, Player[]> {
  const byCell = new Map<number, Player[]>();
  for (const id of state.order) {
    const player = state.players[id];
    if (!player) continue;
    byCell.set(player.position, [...(byCell.get(player.position) ?? []), player]);
  }
  return byCell;
}

interface BoardCellProps {
  cell: number;
  eventLabel?: string;
  players: Player[];
  /** Le joueur dont c'est le tour, s'il se trouve sur cette case. */
  current: Player | null;
  isBlacklisted: boolean;
  myId: string;
  currentId: string | null;
}

function BoardCell({ cell, eventLabel, players, current, isBlacklisted, myId, currentId }: BoardCellProps) {
  const color = current?.color;

  return (
    <div
      data-testid={`cell-${cell}`}
      data-current={current ? "true" : undefined}
      className={cn(
        "relative flex min-h-[104px] flex-col gap-1 rounded-xl border-2 border-border p-2 transition-[border-color,background-color,box-shadow] duration-300",
        players.length ? "bg-background" : "bg-background/50",
        isBlacklisted && "border-dashed",
        current && "z-10",
      )}
      style={color ? { borderColor: color, background: `${color}1f`, boxShadow: `0 0 0 3px ${color}40, 0 0 22px ${color}66` } : undefined}
    >
      {current && (
        <>
          {/* Flash joué une seule fois à l'arrivée sur la case (remonté via la clé). */}
          <motion.div
            key={`${current.id}-${cell}`}
            initial={{ opacity: 0.55 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            className="pointer-events-none absolute inset-0 rounded-xl"
            style={{ background: color }}
            aria-hidden
          />
          <div className="pointer-events-none absolute -top-3 left-0 right-0 z-20 flex justify-center">
            <motion.span
              layoutId="current-player-marker"
              transition={{ type: "spring", stiffness: 300, damping: 26 }}
              className="whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-white shadow-lg"
              style={{ background: color }}
              data-testid="current-player-marker"
            >
              {current.id === myId ? "Toi" : current.name.slice(0, 10)}
            </motion.span>
          </div>
        </>
      )}

      <div className={cn("relative flex items-baseline justify-between gap-1", isBlacklisted && "opacity-40")}>
        <span className={cn("text-xl font-black", isBlacklisted && "line-through")} style={color ? { color } : undefined}>
          {cell}
        </span>
        <span className="text-right text-[11px] leading-tight text-muted-foreground">{eventLabel}</span>
      </div>
      <div className="relative mt-auto flex flex-wrap gap-1">
        {players.map((p) => (
          <Pawn key={p.id} player={p} isMe={p.id === myId} isCurrent={p.id === currentId} />
        ))}
      </div>
    </div>
  );
}

function Pawn({ player, isMe, isCurrent }: { player: Player; isMe: boolean; isCurrent: boolean }) {
  return (
    <motion.div
      layoutId={`pawn-${player.id}`}
      transition={{ type: "spring", stiffness: 300, damping: 26 }}
      title={player.name}
      data-testid={`pawn-${player.name}`}
      className={cn(
        "flex h-7 min-w-7 items-center justify-center rounded-full px-1.5 text-[11px] font-black text-white shadow",
        !player.connected && "opacity-40",
        isMe && "ring-2 ring-white",
        isCurrent && "ring-2 ring-white ring-offset-2 ring-offset-background",
      )}
      style={{ background: player.color }}
    >
      {player.name.slice(0, 3)}
    </motion.div>
  );
}
