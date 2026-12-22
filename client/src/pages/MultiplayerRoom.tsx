import { useMemo, useState } from "react";
import { useLocation, useParams } from "wouter";
import { getBoard } from "@/data/boards";
import {
  availableFaces, getMyPlayerId, MOVE_DIE_SIDES, normalizeRoomCode, useRoom,
} from "@/multiplayer/useRoom";
import { getSavedName } from "@/multiplayer/playerName";
import { useRollConfetti } from "@/hooks/useRollConfetti";
import { NamePrompt } from "@/components/multiplayer/NamePrompt";
import { RoomLoading } from "@/components/multiplayer/RoomLoading";
import { RoomHeader } from "@/components/multiplayer/RoomHeader";
import { SharedBoard } from "@/components/multiplayer/SharedBoard";
import { TurnBanner } from "@/components/multiplayer/TurnBanner";
import { LastRollBanner } from "@/components/multiplayer/LastRollBanner";
import { RollPanel } from "@/components/multiplayer/RollPanel";
import { TurnOrderPanel } from "@/components/multiplayer/TurnOrderPanel";
import { RollLog } from "@/components/multiplayer/RollLog";
import { CombatView } from "@/components/multiplayer/CombatView";
import { SpeedPanel } from "@/components/multiplayer/SpeedPanel";
import { BlacklistPanel } from "@/components/dice/BlacklistPanel";
import { Banner, PageShell, SidebarLayout } from "@/components/common/layout";
import { range } from "@/lib/dice";

export default function MultiplayerRoom() {
  const params = useParams<{ code: string }>();
  const code = normalizeRoomCode(params.code ?? "");
  const playerId = useMemo(getMyPlayerId, []);
  const [playerName, setPlayerName] = useState(() => getSavedName().trim());

  if (!playerName) {
    return <NamePrompt roomCode={code} onConfirm={setPlayerName} />;
  }
  return <Room code={code} playerId={playerId} playerName={playerName} />;
}

interface RoomProps {
  code: string;
  playerId: string;
  playerName: string;
}

function Room({ code, playerId, playerName }: RoomProps) {
  const [, setLocation] = useLocation();
  const { state, status, error, isHost, roll, rollMove, endTurn, setMyBlacklist, setMySpeed, setMyBuff, hostActions } = useRoom(code, playerId, playerName);
  useRollConfetti(state?.lastRoll);

  const leave = () => setLocation("/multi");

  if (!state) {
    return <RoomLoading roomCode={code} error={error} onBack={leave} />;
  }

  const board = getBoard(state.boardId);
  const me = state.players[playerId];
  const current = state.currentPlayerId ? state.players[state.currentPlayerId] : null;
  const isMyTurn = state.currentPlayerId === playerId;
  const roller = state.rolling ? state.players[state.rolling.playerId] : null;
  const cells = range(board.sides);
  const myBlacklist = me?.blacklist ?? [];
  const hasActiveCells = availableFaces(board.sides, myBlacklist).length > 0;

  const toggleBlacklist = (face: number) =>
    setMyBlacklist(myBlacklist.includes(face) ? myBlacklist.filter((f) => f !== face) : [...myBlacklist, face]);

  return (
    <PageShell className={board.theme}>
      <RoomHeader
        boardLabel={board.label}
        roomCode={state.code}
        playerName={playerName}
        playerColor={me?.color}
        isHost={isHost}
        status={status}
        onLeave={leave}
      />

      {error && <ErrorBanner message={error} />}

      {state.combat?.active ? (
        <CombatView
          state={state}
          myId={playerId}
          isHost={isHost}
          actions={hostActions}
          onSetMySpeed={setMySpeed}
          onSetMyBuff={setMyBuff}
        />
      ) : (
        <SidebarLayout
          main={
            <>
              <SharedBoard state={state} myId={playerId} myBlacklist={myBlacklist} />

              <div className="grid gap-4 md:grid-cols-2">
                <TurnBanner current={current} isMyTurn={isMyTurn} turnRolled={state.turnRolled} />
                <LastRollBanner rolling={state.rolling} roller={roller} lastRoll={state.lastRoll} events={board.events} />
              </div>

              <RollPanel
                moveSides={MOVE_DIE_SIDES}
                isMyTurn={isMyTurn}
                turnRolled={state.turnRolled}
                hasAvailableFaces={hasActiveCells}
                canAct={status === "connected" && !!me}
                isRolling={!!state.rolling}
                diceColor={roller?.color ?? state.lastRoll?.color}
                lastRoll={state.lastRoll}
                myId={playerId}
                onRoll={roll}
                onMoveRoll={rollMove}
                onEndTurn={endTurn}
              />
            </>
          }
          sidebar={
            <>
              <TurnOrderPanel state={state} myId={playerId} isHost={isHost} actions={hostActions} />
              <BlacklistPanel
                cells={cells}
                blacklist={myBlacklist}
                onToggle={toggleBlacklist}
                onClear={() => setMyBlacklist([])}
                description="Les cases exclues sont sautées quand tu avances : elles ne comptent pas dans tes pas. Les autres joueurs ne sont pas concernés."
              />
              {me && <SpeedPanel speed={me.speed} onChange={setMySpeed} disabled={status !== "connected"} />}
              <RollLog log={state.log} events={board.events} />
            </>
          }
        />
      )}
    </PageShell>
  );
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <Banner tone="neutral" className="border-yellow-500/40 bg-yellow-500/10 px-4 py-2 text-left text-sm text-yellow-200" data-testid="room-error">
      {message}
    </Banner>
  );
}
