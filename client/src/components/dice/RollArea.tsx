import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function RollArea({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-col items-center gap-8 py-8", className)} {...props} />;
}
