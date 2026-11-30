"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { respondToQuotationAction } from "@/actions/client";
import { Button } from "@/components/ui/button";

export function QuotationResponse({ quotationId }: { quotationId: string }) {
  const [pending, start] = useTransition();
  const [confirm, setConfirm] = useState<null | boolean>(null);

  const send = (accept: boolean) =>
    start(async () => {
      const res = await respondToQuotationAction(quotationId, accept);
      if (res.ok) toast.success(res.message);
      else toast.error(res.message);
      setConfirm(null);
    });

  if (confirm !== null) {
    return (
      <div className="rounded-lg border border-gold/40 bg-gold-50 p-5">
        <p className="text-sm text-navy">
          {confirm ? "Confirmez-vous l'acceptation de ce devis ? Le cabinet sera informé et vous recontactera pour la suite." : "Confirmez-vous le refus de ce devis ?"}
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button onClick={() => send(confirm)} loading={pending} variant={confirm ? "primary" : "danger"}>
            {confirm ? "Oui, j'accepte" : "Oui, je refuse"}
          </Button>
          <Button variant="outline" onClick={() => setConfirm(null)} disabled={pending}>Annuler</Button>
        </div>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap gap-3">
      <Button onClick={() => setConfirm(true)}>Accepter le devis</Button>
      <Button variant="outline" onClick={() => setConfirm(false)}>Refuser</Button>
    </div>
  );
}
