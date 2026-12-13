import { Button } from "@/components/ui/button";

const QUICK_ROLLS = [3, 10, 100];

export function QuickRolls({ disabled, onRoll }: { disabled?: boolean; onRoll: (sides: number) => void }) {
  return (
    <div className="grid w-full max-w-2xl grid-cols-2 gap-4 md:grid-cols-3">
      {QUICK_ROLLS.map((sides) => (
        <Button key={sides} variant="outline" className="h-16 w-full text-lg" onClick={() => onRoll(sides)} disabled={disabled}>
          Roll {sides}
        </Button>
      ))}
    </div>
  );
}
