import { useLocation } from "wouter";
import { AlertCircle } from "lucide-react";
import { BackButton } from "@/components/common/BackButton";
import { CenteredScreen, Panel } from "@/components/common/layout";

export default function NotFound() {
  const [, setLocation] = useLocation();

  return (
    <CenteredScreen>
      <Panel className="w-full max-w-md space-y-4 p-6">
        <div className="flex items-center gap-2">
          <AlertCircle className="size-8 text-primary" />
          <h1 className="text-2xl font-bold">404 Page Not Found</h1>
        </div>
        <p className="text-sm text-muted-foreground">Did you forget to add the page to the router?</p>
        <BackButton onClick={() => setLocation("/")} />
      </Panel>
    </CenteredScreen>
  );
}
