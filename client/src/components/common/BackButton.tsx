import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BackButtonProps {
  label?: string;
  onClick: () => void;
  className?: string;
}

export function BackButton({ label = "Retour", onClick, className }: BackButtonProps) {
  return (
    <Button variant="ghost" size="sm" className={className} onClick={onClick}>
      <ArrowLeft /> {label}
    </Button>
  );
}
