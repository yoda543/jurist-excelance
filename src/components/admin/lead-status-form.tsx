"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { updateLeadAction } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { Field, Select, Textarea } from "@/components/ui/form-controls";
import { PROSPECT_STATUS } from "@/lib/labels";
import type { LeadStatus } from "@/types/database";

export function LeadStatusForm({ id, status, notes }: { id: string; status: LeadStatus; notes: string }) {
  const [value, setValue] = useState<LeadStatus>(status);
  const [text, setText] = useState(notes);
  const [pending, start] = useTransition();
  const dirty = value !== status || text !== notes;

  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const res = await updateLeadAction({ id, status: value, notes: text });
          if (res.ok) toast.success(res.message);
          else toast.error(res.message);
        });
      }}
    >
      <Field id="lead-status" label="Statut de la demande">
        <Select id="lead-status" value={value} onChange={(e) => setValue(e.target.value as LeadStatus)}>
          {Object.entries(PROSPECT_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </Select>
      </Field>
      <Field id="lead-notes" label="Notes internes" hint="Visibles par l'équipe uniquement, jamais par le client.">
        <Textarea id="lead-notes" rows={5} maxLength={5000} value={text} onChange={(e) => setText(e.target.value)} />
      </Field>
      <Button type="submit" loading={pending} disabled={!dirty}>Enregistrer</Button>
    </form>
  );
}
