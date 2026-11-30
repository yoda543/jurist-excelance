"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { cancelAppointmentAction } from "@/actions/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form-controls";

export function CancelAppointmentButton({ appointmentId }: { appointmentId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [pending, start] = useTransition();

  if (!open) {
    return <button type="button" onClick={() => setOpen(true)} className="text-sm font-medium text-danger hover:underline">Annuler</button>;
  }
  return (
    <div className="flex min-w-60 flex-col gap-2">
      <Input aria-label="Motif de l'annulation (facultatif)" placeholder="Motif (facultatif)" value={reason} maxLength={500} onChange={(e) => setReason(e.target.value)} className="h-9" />
      <div className="flex gap-2">
        <Button size="sm" variant="danger" loading={pending} onClick={() => start(async () => {
          const res = await cancelAppointmentAction(appointmentId, reason);
          if (res.ok) toast.success(res.message); else toast.error(res.message);
          setOpen(false);
        })}>Confirmer l&apos;annulation</Button>
        <Button size="sm" variant="ghost" onClick={() => setOpen(false)} disabled={pending}>Retour</Button>
      </div>
    </div>
  );
}
