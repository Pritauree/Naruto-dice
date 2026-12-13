import { Ban } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Panel, PanelHint, PanelTitle } from "@/components/common/layout";
import { cn } from "@/lib/utils";

interface BlacklistPanelProps {
  cells: number[];
  blacklist: number[];
  onToggle: (cell: number) => void;
  onClear: () => void;
  description?: string;
}

export function BlacklistPanel({
  cells,
  blacklist,
  onToggle,
  onClear,
  description = "Cliquez sur une case pour l'exclure des tirages du dé principal.",
}: BlacklistPanelProps) {
  const activeCount = cells.filter((c) => !blacklist.includes(c)).length;

  return (
    <Panel as="aside">
      <PanelTitle icon={<Ban className="size-5 text-primary" />}>Liste noire</PanelTitle>
      <p className="text-sm text-muted-foreground">{description}</p>
      <div className="grid grid-cols-4 gap-2">
        {cells.map((n) => {
          const isBlacklisted = blacklist.includes(n);
          return (
            <button
              key={n}
              type="button"
              onClick={() => onToggle(n)}
              className={cn(
                "h-10 rounded-lg border-2 text-sm font-bold transition-all",
                isBlacklisted
                  ? "border-primary bg-primary/20 text-primary line-through"
                  : "border-border bg-background hover:border-primary/50",
              )}
            >
              {n}
            </button>
          );
        })}
      </div>
      <PanelHint>
        {activeCount} / {cells.length} cases actives
      </PanelHint>
      {blacklist.length > 0 && (
        <Button variant="ghost" size="sm" className="w-full" onClick={onClear}>
          Réinitialiser la liste noire
        </Button>
      )}
    </Panel>
  );
}
