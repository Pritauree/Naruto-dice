import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PageShell({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex min-h-screen flex-col gap-8 bg-background p-4 text-foreground md:p-8", className)} {...props} />;
}

export function CenteredScreen({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex min-h-screen flex-col items-center justify-center bg-background p-4", className)} {...props} />;
}

export function SidebarLayout({ main, sidebar }: { main: ReactNode; sidebar: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">{main}</div>
      <div className="space-y-6">{sidebar}</div>
    </div>
  );
}

interface PanelProps extends HTMLAttributes<HTMLElement> {
  as?: "div" | "aside";
}

export function Panel({ as: Tag = "div", className, ...props }: PanelProps) {
  return <Tag className={cn("h-fit space-y-3 rounded-2xl border-2 border-primary/20 bg-card p-4", className)} {...props} />;
}

export function PanelTitle({ icon, className, children }: { icon?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      {icon}
      <h2 className={cn("text-lg font-bold", className)}>{children}</h2>
    </div>
  );
}

export function PanelHint({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("text-xs text-muted-foreground", className)} {...props} />;
}

interface BannerProps extends HTMLAttributes<HTMLDivElement> {
  tone?: "primary" | "neutral";
}

export function Banner({ tone = "primary", className, ...props }: BannerProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border-2 p-4 text-center",
        tone === "primary" && "border-primary/30 bg-primary/10",
        className,
      )}
      {...props}
    />
  );
}

export function ColorDot({ color, className }: { color: string; className?: string }) {
  return <span className={cn("size-3 shrink-0 rounded-full", className)} style={{ background: color }} />;
}
