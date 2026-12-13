import type { ReactNode } from "react";
import { BackButton } from "@/components/common/BackButton";

interface GameHeaderProps {
  title: ReactNode;
  subtitle: ReactNode;
  actions?: ReactNode;
  backLabel?: string;
  onBack: () => void;
}

export function GameHeader({ title, subtitle, actions, backLabel, onBack }: GameHeaderProps) {
  return (
    <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
      <div>
        <BackButton label={backLabel} onClick={onBack} className="-ml-2 mb-2" />
        <h1 className="flex items-center gap-2 text-4xl font-black text-primary">{title}</h1>
        <p className="text-muted-foreground">{subtitle}</p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </div>
  );
}

export function PlayerLabel({ label, name, color }: { label: string; name: string; color?: string }) {
  return (
    <>
      {label} : <span className="font-bold text-foreground" style={color ? { color } : undefined}>{name}</span>
    </>
  );
}
