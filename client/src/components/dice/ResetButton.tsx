import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ResetButton({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) {
  return (
    <Button variant="outline" size="sm" onClick={onClick} disabled={disabled}>
      <RefreshCw /> Reset
    </Button>
  );
}
