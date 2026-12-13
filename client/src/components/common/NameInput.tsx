import type { ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function NameInput({ className, ...props }: ComponentProps<typeof Input>) {
  return (
    <Input
      maxLength={24}
      className={cn(
        "h-14 rounded-2xl border-2 border-primary/20 bg-card text-center text-xl transition-all focus:border-primary",
        className,
      )}
      {...props}
    />
  );
}
