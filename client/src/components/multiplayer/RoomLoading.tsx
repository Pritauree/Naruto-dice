import { Dices } from "lucide-react";
import { BackButton } from "@/components/common/BackButton";
import { CenteredScreen } from "@/components/common/layout";

interface RoomLoadingProps {
  roomCode: string;
  error: string | null;
  onBack: () => void;
}

export function RoomLoading({ roomCode, error, onBack }: RoomLoadingProps) {
  return (
    <CenteredScreen className="gap-4 text-center">
      <Dices className="size-12 animate-spin text-primary" />
      <p className="text-xl font-bold">Connexion au salon {roomCode}…</p>
      {error && <p className="max-w-sm text-muted-foreground">{error}</p>}
      <BackButton onClick={onBack} />
    </CenteredScreen>
  );
}
