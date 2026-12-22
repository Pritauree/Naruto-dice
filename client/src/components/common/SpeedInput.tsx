import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface SpeedInputProps {
  value: number;
  onCommit: (value: number) => void;
  /** Autorise les valeurs négatives (débuff). */
  signed?: boolean;
  title?: string;
  className?: string;
}

/** Champ numérique : ne renvoie la valeur qu'à la perte de focus / Entrée, pour éviter de spammer le réseau à chaque frappe. */
export function SpeedInput({ value, onCommit, signed, title, className }: SpeedInputProps) {
  const [draft, setDraft] = useState(String(value));

  useEffect(() => setDraft(String(value)), [value]);

  const commit = () => {
    const n = Number(draft);
    if (!Number.isFinite(n)) setDraft(String(value));
    else if (n !== value) onCommit(n);
  };

  return (
    <Input
      type="number"
      min={signed ? undefined : 0}
      value={draft}
      title={title}
      aria-label={title}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          commit();
          (e.target as HTMLInputElement).blur();
        }
      }}
      className={cn("h-8 w-24 text-center", className)}
    />
  );
}
