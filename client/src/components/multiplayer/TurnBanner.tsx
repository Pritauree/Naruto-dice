import { Banner } from "@/components/common/layout";
import type { Player } from "@/multiplayer/useRoom";

interface TurnBannerProps {
  current: Player | null;
  isMyTurn: boolean;
  turnRolled: boolean;
}

export function TurnBanner({ current, isMyTurn, turnRolled }: TurnBannerProps) {
  const status = !current
    ? null
    : turnRolled
      ? isMyTurn
        ? `Case ${current.position} — termine ton tour`
        : `Case ${current.position} — attend la fin de son tour`
      : isMyTurn
        ? `Case ${current.position} — à toi de lancer`
        : `Case ${current.position} — lance son dé`;

  return (
    <Banner
      tone="neutral"
      className="border-border"
      style={current ? { borderColor: current.color, background: `${current.color}15` } : undefined}
      data-testid="turn-banner"
    >
      <p className="text-sm text-muted-foreground">Tour de</p>
      <p className="text-2xl font-black" style={{ color: current?.color }}>
        {isMyTurn ? "C'est ton tour !" : current?.name ?? "—"}
      </p>
      {status && <p className="text-xs text-muted-foreground" data-testid="turn-status">{status}</p>}
    </Banner>
  );
}
