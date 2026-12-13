import { useState } from "react";
import { CenteredScreen } from "@/components/common/layout";
import { MenuButton } from "@/components/common/MenuButton";
import { NameInput } from "@/components/common/NameInput";
import { getSavedName, saveName } from "@/multiplayer/playerName";

interface NamePromptProps {
  roomCode: string;
  onConfirm: (name: string) => void;
}

export function NamePrompt({ roomCode, onConfirm }: NamePromptProps) {
  const [name, setName] = useState(getSavedName);

  const confirm = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    saveName(trimmed);
    onConfirm(trimmed);
  };

  return (
    <CenteredScreen>
      <div className="w-full max-w-sm space-y-4 text-center">
        <h1 className="text-3xl font-black text-primary">Salon {roomCode}</h1>
        <p className="text-muted-foreground">Choisis ton nom pour rejoindre la partie.</p>
        <NameInput
          autoFocus
          placeholder="Ton nom"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && confirm()}
        />
        <MenuButton disabled={!name.trim()} onClick={confirm}>
          Rejoindre
        </MenuButton>
      </div>
    </CenteredScreen>
  );
}
