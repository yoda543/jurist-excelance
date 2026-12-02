"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { assignCaseAction } from "@/actions/team";
import { Select } from "@/components/ui/form-controls";
import type { StaffOption } from "@/lib/data/lookups";

/** Attribution d'un dossier à un employé (réservée aux administrateurs, contrôlée aussi en base). */
export function AssignCaseSelect({ caseId, current, staff }: { caseId: string; current: string | null; staff: StaffOption[] }) {
  const [value, setValue] = useState(current ?? "");
  const [pending, start] = useTransition();

  return (
    <Select
      aria-label="Responsable du dossier"
      className="h-9 min-w-44 text-xs"
      value={value}
      disabled={pending}
      onChange={(e) => {
        const next = e.target.value;
        const previous = value;
        setValue(next);
        start(async () => {
          const res = await assignCaseAction({ caseId, userId: next || null });
          if (res.ok) toast.success(res.message);
          else {
            setValue(previous);
            toast.error(res.message);
          }
        });
      }}
    >
      <option value="">Non affecté</option>
      {staff.map((s) => <option key={s.id} value={s.id}>{s.name} — {s.roleLabel}</option>)}
    </Select>
  );
}
