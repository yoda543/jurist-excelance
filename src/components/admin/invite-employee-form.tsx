"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { inviteEmployeeAction } from "@/actions/team";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/form-controls";
import { ROLE_LABELS, STAFF_ROLES } from "@/lib/auth/roles";
import type { AppRole } from "@/types/database";

export function InviteEmployeeForm({ canCreateSuperAdmin, enabled }: { canCreateSuperAdmin: boolean; enabled: boolean }) {
  const [pending, start] = useTransition();
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>({});
  const roles = STAFF_ROLES.filter((r) => canCreateSuperAdmin || r !== "super_admin");

  return (
    <form
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const f = new FormData(form);
        start(async () => {
          const res = await inviteEmployeeAction({
            email: String(f.get("email") ?? ""),
            firstName: String(f.get("firstName") ?? ""),
            lastName: String(f.get("lastName") ?? ""),
            role: String(f.get("role") ?? "assistant") as Exclude<AppRole, "client">,
            jobTitle: String(f.get("jobTitle") ?? ""),
            department: String(f.get("department") ?? ""),
          });
          if (res.ok) {
            toast.success(res.message ?? "Invitation envoyée.");
            setErrors({});
            form.reset();
          } else {
            setErrors(res.fieldErrors ?? {});
            toast.error(res.message);
          }
        });
      }}
    >
      <Field id="inv-first" label="Prénom" required error={errors.firstName?.[0]}><Input id="inv-first" name="firstName" required maxLength={80} autoComplete="off" /></Field>
      <Field id="inv-last" label="Nom" required error={errors.lastName?.[0]}><Input id="inv-last" name="lastName" required maxLength={80} autoComplete="off" /></Field>
      <Field id="inv-email" label="Adresse e-mail professionnelle" required error={errors.email?.[0]}><Input id="inv-email" name="email" type="email" required maxLength={254} autoComplete="off" /></Field>
      <Field id="inv-role" label="Rôle" required error={errors.role?.[0]} hint="Détermine les écrans et droits accessibles.">
        <Select id="inv-role" name="role" defaultValue="assistant">
          {roles.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
        </Select>
      </Field>
      <Field id="inv-job" label="Fonction / poste" required error={errors.jobTitle?.[0]}><Input id="inv-job" name="jobTitle" required maxLength={120} placeholder="Ex. Juriste, Comptable…" /></Field>
      <Field id="inv-dept" label="Service" error={errors.department?.[0]}><Input id="inv-dept" name="department" maxLength={120} /></Field>
      <div className="sm:col-span-2">
        <Button type="submit" loading={pending} disabled={!enabled}>Envoyer l&apos;invitation</Button>
        {!enabled && <p className="mt-2 text-xs text-muted">Indisponible : la clé secrète serveur n&apos;est pas configurée sur ce site.</p>}
      </div>
    </form>
  );
}
