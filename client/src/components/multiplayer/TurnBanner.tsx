import { Banner } from "@/components/common/layout";
import type { Player } from "@/multiplayer/useRoom";

interface TurnBannerProps {
  current: Player | null;
  isMyTurn: boolean;
}

export function TurnBanner({ current, isMyTurn }: TurnBannerProps) {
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
    </Banner>
  );
}
