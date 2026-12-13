import { AnimatePresence, motion } from "framer-motion";
import { Banner } from "@/components/common/layout";
import { DiceValues } from "@/components/dice/DiceValues";
import { EventLine } from "@/components/dice/EventBanner";
import { describeRoll, describeRolling } from "@/multiplayer/format";
import type { Player, RollEntry, RoomState } from "@/multiplayer/useRoom";

interface LastRollBannerProps {
  rolling: RoomState["rolling"];
  roller: Player | null;
  lastRoll: RollEntry | null;
  events: Record<number, string>;
}

export function LastRollBanner({ rolling, roller, lastRoll, events }: LastRollBannerProps) {
  return (
    <Banner className="flex min-h-[92px] flex-col justify-center" data-testid="last-roll">
      <AnimatePresence mode="wait">
        {rolling ? (
          <motion.p key="rolling" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-lg font-bold">
            <span style={{ color: roller?.color }}>{roller?.name}</span> {describeRolling(rolling)}
          </motion.p>
        ) : lastRoll ? (
          <motion.div key={lastRoll.id} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-lg font-bold">
              <span style={{ color: lastRoll.color }}>{lastRoll.playerName}</span> {describeRoll(lastRoll)}
            </p>
            {lastRoll.values && <DiceValues values={lastRoll.values} color={lastRoll.color} className="mt-2" />}
            {lastRoll.isMove && <EventLine label={events[lastRoll.to ?? lastRoll.value]} />}
          </motion.div>
        ) : (
          <p className="text-muted-foreground">Aucun lancer pour l'instant</p>
        )}
      </AnimatePresence>
    </Banner>
  );
}
