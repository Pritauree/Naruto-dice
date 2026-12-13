import { cn } from "@/lib/utils";

interface DiceValuesProps {
  values: number[];
  color?: string;
  className?: string;
}

export function DiceValues({ values, color, className }: DiceValuesProps) {
  return (
    <div className={cn("flex flex-wrap justify-center gap-1", className)}>
      {values.map((v, i) => (
        <span
          key={i}
          className="flex size-10 items-center justify-center rounded-lg border-2 border-secondary/50 bg-background font-bold"
          style={color ? { borderColor: color } : undefined}
        >
          {v}
        </span>
      ))}
    </div>
  );
}
