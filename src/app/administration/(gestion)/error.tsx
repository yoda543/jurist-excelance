"use client";

import { Alert } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";

export default function SectionError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl py-16">
      <Alert tone="danger" title="Une erreur est survenue">
        La page n&apos;a pas pu être affichée. Réessayez ; si le problème persiste, contactez l&apos;administrateur.
      </Alert>
      <Button variant="outline" className="mt-6" onClick={reset}>Réessayer</Button>
    </div>
  );
}
