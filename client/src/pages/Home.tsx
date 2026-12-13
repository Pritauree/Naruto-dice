import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Users } from "lucide-react";
import { MenuButton } from "@/components/common/MenuButton";
import { NameInput } from "@/components/common/NameInput";
import { saveName } from "@/multiplayer/playerName";

const SOLO_MODES = [
  { label: "Start Training", path: "/game/local" },
  { label: "Rang S", path: "/game-rang-s/local" },
  { label: "Univers Bleach", path: "/game-bleach/local" },
];

export default function Home() {
  const [, setLocation] = useLocation();
  const [playerName, setPlayerName] = useState("");
  const hasName = !!playerName.trim();

  const start = (path: string) => {
    if (hasName) saveName(playerName);
    setLocation(path);
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background p-4">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/10 via-background to-background" />

      <div className="relative z-10 w-full max-w-lg space-y-8 text-center">
        <motion.div initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="space-y-4">
          <h1 className="text-6xl font-black tracking-tighter text-white drop-shadow-[0_0_15px_rgba(255,102,0,0.5)] md:text-7xl">
            NINJA<br />
            <span className="text-primary">BOARD</span>
          </h1>
          <p className="mx-auto max-w-md text-xl leading-relaxed text-muted-foreground">
            Enter your name and prepare for the ninja exam!
          </p>
        </motion.div>

        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="space-y-4">
          <NameInput
            placeholder="Enter Ninja Name"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && hasName && start(SOLO_MODES[0].path)}
          />

          {SOLO_MODES.map((mode, i) => (
            <MenuButton
              key={mode.path}
              variant={i === 0 ? "default" : "outline"}
              emphasis={i === 0}
              withArrow
              onClick={() => start(mode.path)}
              disabled={!hasName}
            >
              {mode.label}
            </MenuButton>
          ))}

          <MenuButton variant="secondary" withArrow onClick={() => start("/multi")}>
            <Users /> Multijoueur
          </MenuButton>
        </motion.div>
      </div>
    </div>
  );
}
