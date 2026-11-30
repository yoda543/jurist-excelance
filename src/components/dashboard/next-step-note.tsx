import { Info } from "lucide-react";

/** Indique honnêtement les actions qui ne sont pas encore développées. */
export function NextStepNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-4 flex items-start gap-2 text-xs text-muted">
      <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}
