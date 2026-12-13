import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { parsePositiveInt } from "@/lib/dice";

export function CustomRollInput({ disabled, onRoll }: { disabled?: boolean; onRoll: (sides: number) => void }) {
  const [value, setValue] = useState("");

  const submit = () => {
    const sides = parsePositiveInt(value);
    if (!sides || disabled) return;
    setValue("");
    onRoll(sides);
  };

  return (
    <div className="flex w-full max-w-md gap-2">
      <Input
        type="number"
        min="1"
        placeholder="Entrez un chiffre..."
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && submit()}
        disabled={disabled}
        className="h-12 text-lg"
      />
      <Button size="lg" variant="secondary" onClick={submit} disabled={disabled || !value} className="h-12 px-8">
        Roll Custom
      </Button>
    </div>
  );
}
