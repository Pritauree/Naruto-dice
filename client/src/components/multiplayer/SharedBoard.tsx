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
            highlightColor={current?.position === cell ? current.color : undefined}
            isBlacklisted={myBlacklist.includes(cell)}
            myId={myId}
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
  highlightColor?: string;
  isBlacklisted: boolean;
  myId: string;
}

function BoardCell({ cell, eventLabel, players, highlightColor, isBlacklisted, myId }: BoardCellProps) {
  return (
    <div
      data-testid={`cell-${cell}`}
      className={cn(
        "flex min-h-[104px] flex-col gap-1 rounded-xl border-2 border-border p-2 transition-colors",
        players.length ? "bg-background" : "bg-background/50",
        isBlacklisted && "border-dashed",
      )}
      style={highlightColor ? { borderColor: highlightColor, boxShadow: `0 0 16px ${highlightColor}66` } : undefined}
    >
      <div className={cn("flex items-baseline justify-between gap-1", isBlacklisted && "opacity-40")}>
        <span className={cn("text-xl font-black", isBlacklisted && "line-through")}>{cell}</span>
        <span className="text-right text-[11px] leading-tight text-muted-foreground">{eventLabel}</span>
      </div>
      <div className="mt-auto flex flex-wrap gap-1">
        {players.map((p) => (
          <Pawn key={p.id} player={p} isMe={p.id === myId} />
        ))}
      </div>
    </div>
  );
}

function Pawn({ player, isMe }: { player: Player; isMe: boolean }) {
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
      )}
      style={{ background: player.color }}
    >
      {player.name.slice(0, 3)}
    </motion.div>
  );
}
