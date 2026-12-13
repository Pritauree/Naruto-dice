import { useState } from "react";
import { useLocation } from "wouter";
import { LogIn, Plus, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { BackButton } from "@/components/common/BackButton";
import { CenteredScreen } from "@/components/common/layout";
import { MenuButton } from "@/components/common/MenuButton";
import { NameInput } from "@/components/common/NameInput";
import { generateRoomCode, markAsHost, normalizeRoomCode } from "@/multiplayer/useRoom";
import { getSavedName, saveName } from "@/multiplayer/playerName";

export default function MultiplayerLobby() {
  const [, setLocation] = useLocation();
  const [name, setName] = useState(getSavedName);
  const [code, setCode] = useState("");
  const hasName = !!name.trim();
  const roomCode = normalizeRoomCode(code);

  const createRoom = () => {
    if (!hasName) return;
    saveName(name);
    const newCode = generateRoomCode();
    markAsHost(newCode);
    setLocation(`/multi/${newCode}`);
  };

  const joinRoom = () => {
    if (!hasName || !roomCode) return;
    saveName(name);
    setLocation(`/multi/${roomCode}`);
  };

  return (
    <CenteredScreen>
      <div className="w-full max-w-md space-y-6">
        <BackButton onClick={() => setLocation("/")} className="-ml-2" />

        <div className="space-y-2 text-center">
          <h1 className="flex items-center justify-center gap-3 text-5xl font-black text-primary">
            <Users className="size-10" /> Multijoueur
          </h1>
          <p className="text-muted-foreground">
            Crée un salon et partage le code : tout le monde voit le même plateau.
          </p>
        </div>

        <NameInput placeholder="Ton nom" value={name} onChange={(e) => setName(e.target.value)} />

        <MenuButton onClick={createRoom} disabled={!hasName}>
          <Plus /> Créer un salon
        </MenuButton>

        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <div className="h-px flex-1 bg-border" /> ou <div className="h-px flex-1 bg-border" />
        </div>

        <div className="flex gap-2">
          <Input
            placeholder="CODE"
            value={code}
            onChange={(e) => setCode(normalizeRoomCode(e.target.value))}
            onKeyDown={(e) => e.key === "Enter" && joinRoom()}
            className="h-14 rounded-2xl text-center text-xl font-black uppercase tracking-[0.3em]"
          />
          <MenuButton variant="outline" className="w-auto px-6" onClick={joinRoom} disabled={!hasName || !roomCode}>
            <LogIn /> Rejoindre
          </MenuButton>
        </div>
      </div>
    </CenteredScreen>
  );
}
