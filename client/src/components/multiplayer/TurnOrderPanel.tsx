import type { ReactNode } from "react";
import { ArrowDown, ArrowUp, Crown, Dices, Hourglass, Shuffle, WifiOff, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { HostControls } from "@/components/multiplayer/HostControls";
import { ColorDot, Panel, PanelHint, PanelTitle } from "@/components/common/layout";
import type { HostActions, Player, RoomState } from "@/multiplayer/useRoom";

interface TurnOrderPanelProps {
  state: RoomState;
  myId: string;
  isHost: boolean;
  actions: HostActions;
}

export function TurnOrderPanel({ state, myId, isHost, actions }: TurnOrderPanelProps) {
  const locked = !!state.rolling;

  return (
    <Panel data-testid="turn-order">
      <div className="flex items-center justify-between">
        <PanelTitle>Ordre de jeu</PanelTitle>
        {isHost && (
          <Button variant="ghost" size="sm" onClick={actions.shuffle} title="Ordre aléatoire" disabled={locked}>
            <Shuffle /> Mélanger
          </Button>
        )}
      </div>

      <ol className="space-y-2">
        {state.order.map((id, index) => {
          const player = state.players[id];
          if (!player) return null;
          return (
            <PlayerRow
              key={id}
              player={player}
              index={index}
              isLast={index === state.order.length - 1}
              isCurrent={state.currentPlayerId === id}
              hasRolled={state.currentPlayerId === id && state.turnRolled}
              isMe={id === myId}
              isRoomHost={id === state.hostId}
              showHostButtons={isHost}
              actions={actions}
            />
          );
        })}
      </ol>

      {isHost ? (
        <HostControls boardId={state.boardId} locked={locked} actions={actions} />
      ) : (
        <PanelHint className="border-t border-border pt-2">L'hôte choisit le plateau et l'ordre de jeu.</PanelHint>
      )}
    </Panel>
  );
}

interface PlayerRowProps {
  player: Player;
  index: number;
  isLast: boolean;
  isCurrent: boolean;
  hasRolled: boolean;
  isMe: boolean;
  isRoomHost: boolean;
  showHostButtons: boolean;
  actions: HostActions;
}

function PlayerRow({ player, index, isLast, isCurrent, hasRolled, isMe, isRoomHost, showHostButtons, actions }: PlayerRowProps) {
  return (
    <li
      className={cn("flex items-center gap-2 rounded-xl border-2 p-2", isCurrent ? "bg-background" : "border-transparent")}
      style={isCurrent ? { borderColor: player.color } : undefined}
    >
      <span className="w-5 text-center font-bold text-muted-foreground">{index + 1}</span>
      <ColorDot color={player.color} />
      {isCurrent && (
        <span title={hasRolled ? "A joué, doit terminer son tour" : "C'est son tour"}>
          {hasRolled ? <Hourglass className="size-3 text-muted-foreground" /> : <Dices className="size-3" style={{ color: player.color }} />}
        </span>
      )}
      <span className={cn("flex-1 truncate font-bold", !player.connected && "opacity-50")}>
        {player.name}
        {isMe && <span className="text-xs font-normal text-muted-foreground"> (toi)</span>}
        {isRoomHost && <Crown className="ml-1 inline size-3 text-yellow-400" />}
      </span>
      {!player.connected && <WifiOff className="size-3 text-muted-foreground" />}
      <span className="whitespace-nowrap text-xs text-muted-foreground">case {player.position}</span>

      <span className="whitespace-nowrap text-xs text-muted-foreground" title="Vitesse">
        vit. {player.speed}
      </span>

      {showHostButtons && (
        <div className="flex">
          <IconButton title="Monter" disabled={index === 0} onClick={() => actions.move(player.id, -1)}>
            <ArrowUp />
          </IconButton>
          <IconButton title="Descendre" disabled={isLast} onClick={() => actions.move(player.id, 1)}>
            <ArrowDown />
          </IconButton>
          {!isCurrent && (
            <IconButton title="Donner la main" onClick={() => actions.setCurrent(player.id)}>
              <Dices />
            </IconButton>
          )}
          {!isMe && (
            <IconButton title="Retirer du salon" onClick={() => actions.remove(player.id)}>
              <X />
            </IconButton>
          )}
        </div>
      )}
    </li>
  );
}

function IconButton({ title, disabled, onClick, children }: {
  title: string;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Button variant="ghost" size="icon" className="size-7" title={title} disabled={disabled} onClick={onClick}>
      {children}
    </Button>
  );
}
