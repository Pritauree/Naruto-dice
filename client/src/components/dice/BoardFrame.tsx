import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function BoardFrame({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className="rounded-3xl border-2 border-primary/20 bg-card p-4 shadow-xl md:p-6" {...props}>
      <div className={cn("grid gap-4", className)}>{children}</div>
    </div>
  );
}
