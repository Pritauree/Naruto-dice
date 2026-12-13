import { useLocation } from "wouter";
import { GameHeader, PlayerLabel } from "@/components/common/GameHeader";
import { PageShell } from "@/components/common/layout";
import { SoloBoard } from "@/components/dice/SoloBoard";
import { EventBanner } from "@/components/dice/EventBanner";
import { SoloRollArea } from "@/components/dice/SoloRollArea";
import { ResetButton } from "@/components/dice/ResetButton";
import { getBoard } from "@/data/boards";
import { useSoloDice } from "@/hooks/useSoloDice";
import { usePlayerName } from "@/hooks/usePlayerName";
import { range } from "@/lib/dice";

const NARUTO_ACCENT = "#FF6600";

export default function ClassicGame({ boardId }: { boardId: string }) {
  const [, setLocation] = useLocation();
  const board = getBoard(boardId);
  const playerName = usePlayerName("Ninja");
  const game = useSoloDice({ moveSides: board.sides, accent: NARUTO_ACCENT });

  return (
    <PageShell>
      <GameHeader
        title="Ninja Training"
        subtitle={<PlayerLabel label="Ninja" name={playerName} />}
        actions={<ResetButton onClick={game.reset} />}
        onBack={() => setLocation("/")}
      />

      <SoloBoard
        cells={range(board.sides)}
        position={game.position}
        accent={NARUTO_ACCENT}
        columnsClassName="grid-cols-5 lg:grid-cols-9"
      />

      {game.showEvent && (
        <EventBanner rollValue={game.rollValue!} position={game.position} eventLabel={board.events[game.position]} />
      )}

      <SoloRollArea
        rollValue={game.rollValue}
        isRolling={game.isRolling}
        accent={NARUTO_ACCENT}
        moveSides={board.sides}
        moveLabel="Move"
        onRoll={game.roll}
      />
    </PageShell>
  );
}
