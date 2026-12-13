import type { ComponentProps } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface MenuButtonProps extends ComponentProps<typeof Button> {
  emphasis?: boolean;
  withArrow?: boolean;
}

export function MenuButton({ emphasis, withArrow, className, children, ...props }: MenuButtonProps) {
  return (
    <Button
      size="lg"
      className={cn(
        "group h-14 w-full rounded-2xl text-lg transition-all",
        emphasis && "h-16 text-xl shadow-lg",
        className,
      )}
      {...props}
    >
      {children}
      {withArrow && <ArrowRight className="transition-transform group-hover:translate-x-1" />}
    </Button>
  );
}
