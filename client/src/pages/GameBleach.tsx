import { useLocation } from "wouter";
import { Swords } from "lucide-react";
import { GameHeader, PlayerLabel } from "@/components/common/GameHeader";
import { PageShell, SidebarLayout } from "@/components/common/layout";
import { NativeSelect } from "@/components/ui/native-select";
import { SoloBoard } from "@/components/dice/SoloBoard";
import { EventBanner } from "@/components/dice/EventBanner";
import { SoloRollArea } from "@/components/dice/SoloRollArea";
import { MultiDiceRoller } from "@/components/dice/MultiDiceRoller";
import { BlacklistPanel } from "@/components/dice/BlacklistPanel";
import { ResetButton } from "@/components/dice/ResetButton";
import { bleachTiers } from "@/data/bleachTiers";
import { BLEACH_ACCENT, useBleachGame } from "@/hooks/useBleachGame";
import { usePlayerName } from "@/hooks/usePlayerName";

export default function GameBleach() {
  const [, setLocation] = useLocation();
  const playerName = usePlayerName("Shinigami");
  const game = useBleachGame();
  const hasAvailableFaces = game.availableFaces.length > 0;

  return (
    <PageShell className="theme-bleach">
      <GameHeader
        title={<><Swords className="size-8" /> Bleach</>}
        subtitle={<PlayerLabel label="Shinigami" name={playerName} />}
        actions={
          <>
            <NativeSelect value={game.tierId} onChange={(e) => game.setTierId(e.target.value)} disabled={game.isRolling}>
              {bleachTiers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label} ({t.diceSides} cases)
                </option>
              ))}
            </NativeSelect>
            <ResetButton onClick={game.reset} />
          </>
        }
        onBack={() => setLocation("/")}
      />

      <SidebarLayout
        main={
          <>
            <SoloBoard
              cells={game.cells}
              position={game.position}
              accent={BLEACH_ACCENT}
              blacklist={game.blacklist}
              columnsClassName="grid-cols-5 sm:grid-cols-6 md:grid-cols-8"
            />

            {game.showEvent && (
              <EventBanner
                rollValue={game.rollValue!}
                position={game.position}
                eventLabel={game.tier.events[game.position]}
              />
            )}

            <SoloRollArea
              rollValue={game.rollValue}
              isRolling={game.isRolling}
              accent={BLEACH_ACCENT}
              moveSides={game.tier.diceSides}
              moveDisabled={!hasAvailableFaces}
              moveHint={hasAvailableFaces ? undefined : "Toutes les faces du dé principal sont dans la liste noire."}
              onRoll={game.roll}
            >
              <MultiDiceRoller results={game.multiResults} disabled={game.isMultiRolling} onRoll={game.multiRoll} />
            </SoloRollArea>
          </>
        }
        sidebar={
          <BlacklistPanel
            cells={game.cells}
            blacklist={game.blacklist}
            onToggle={game.toggleBlacklist}
            onClear={game.clearBlacklist}
          />
        }
      />
    </PageShell>
  );
}
