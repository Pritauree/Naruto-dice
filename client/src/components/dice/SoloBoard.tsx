import { motion } from "framer-motion";
import { BoardFrame } from "@/components/dice/BoardFrame";
import { cn } from "@/lib/utils";

interface SoloBoardProps {
  cells: number[];
  position: number;
  accent: string;
  blacklist?: number[];
  columnsClassName: string;
}

export function SoloBoard({ cells, position, accent, blacklist = [], columnsClassName }: SoloBoardProps) {
  return (
    <BoardFrame className={cn("justify-items-center", columnsClassName)}>
      {cells.map((cell) => {
        const isHere = position === cell;
        const isBlacklisted = blacklist.includes(cell);
        return (
          <div
            key={cell}
            className={cn(
              "relative flex size-16 items-center justify-center rounded-xl border-2 transition-all",
              isHere ? "z-10 scale-110 border-primary bg-primary text-white" : "border-border bg-background",
              isBlacklisted && !isHere && "opacity-40",
            )}
            style={isHere ? { boxShadow: `0 0 20px ${accent}80` } : undefined}
          >
            <span className={cn("text-xl font-black", isBlacklisted && "line-through")}>{cell}</span>
            {isHere && (
              <motion.div
                layoutId="player-marker"
                className="absolute -right-2 -top-2 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-primary shadow-sm"
              >
                YOU
              </motion.div>
            )}
          </div>
        );
      })}
    </BoardFrame>
  );
}
