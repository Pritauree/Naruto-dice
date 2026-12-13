import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Panel, PanelTitle } from "@/components/common/layout";
import { DiceValues } from "@/components/dice/DiceValues";
import { parsePositiveInt } from "@/lib/dice";

interface MultiDiceRollerProps {
  results: number[] | null;
  disabled?: boolean;
  onRoll: (count: number, sides: number) => void;
}

export function MultiDiceRoller({ results, disabled, onRoll }: MultiDiceRollerProps) {
  const [count, setCount] = useState("2");
  const [sides, setSides] = useState("6");

  const submit = () => {
    const c = parsePositiveInt(count);
    const s = parsePositiveInt(sides);
    if (!c || !s) return;
    onRoll(c, s);
  };

  return (
    <Panel className="w-full max-w-md border-secondary/30">
      <PanelTitle className="text-secondary">Lancer plusieurs dés</PanelTitle>
      <div className="flex items-center gap-2">
        <Input
          type="number"
          min="1"
          value={count}
          onChange={(e) => setCount(e.target.value)}
          disabled={disabled}
          className="h-12 text-lg"
          aria-label="Nombre de dés"
        />
        <span className="shrink-0 text-muted-foreground">dé(s) de</span>
        <Input
          type="number"
          min="1"
          value={sides}
          onChange={(e) => setSides(e.target.value)}
          disabled={disabled}
          className="h-12 text-lg"
          aria-label="Nombre de faces"
        />
      </div>
      <Button variant="secondary" className="h-12 w-full" onClick={submit} disabled={disabled}>
        Lancer
      </Button>

      {results && (
        <div className="space-y-2 pt-2">
          <DiceValues values={results} className="gap-2" />
          <p className="text-center text-sm text-muted-foreground">
            Total : <span className="font-bold text-foreground">{results.reduce((a, b) => a + b, 0)}</span>
          </p>
        </div>
      )}
    </Panel>
  );
}
