import { useState } from "react";
import { Check, Copy, Wifi, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GameHeader, PlayerLabel } from "@/components/common/GameHeader";
import { cn } from "@/lib/utils";
import type { RoomStatus } from "@/multiplayer/useRoom";

interface RoomHeaderProps {
  boardLabel: string;
  roomCode: string;
  playerName: string;
  playerColor?: string;
  isHost: boolean;
  status: RoomStatus;
  onLeave: () => void;
}

export function RoomHeader({ boardLabel, roomCode, playerName, playerColor, isHost, status, onLeave }: RoomHeaderProps) {
  return (
    <GameHeader
      title={boardLabel}
      subtitle={
        <>
          <PlayerLabel label="Joueur" name={playerName} color={playerColor} />
          {isHost && <span className="ml-2 text-xs font-bold text-primary">(hôte)</span>}
        </>
      }
      actions={
        <>
          <RoomCodeBadge code={roomCode} />
          <ConnectionStatus status={status} />
        </>
      }
      backLabel="Quitter"
      onBack={onLeave}
    />
  );
}

function RoomCodeBadge({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
    }
  };

  return (
    <div className="flex items-center gap-2 rounded-xl border-2 border-primary/20 bg-card px-4 py-2">
      <span className="text-xs text-muted-foreground">Salon</span>
      <span className="text-2xl font-black tracking-[0.25em]" data-testid="room-code">{code}</span>
      <Button variant="ghost" size="sm" onClick={copyLink} title="Copier le lien d'invitation">
        {copied ? <Check /> : <Copy />}
        <span className="hidden sm:inline">{copied ? "Copié" : "Lien"}</span>
      </Button>
    </div>
  );
}

function ConnectionStatus({ status }: { status: RoomStatus }) {
  const connected = status === "connected";
  return (
    <span className={cn("flex items-center gap-1 text-sm", connected ? "text-green-500" : "text-yellow-500")}>
      {connected ? <Wifi className="size-4" /> : <WifiOff className="size-4" />}
      {connected ? "Connecté" : "Reconnexion…"}
    </span>
  );
}
