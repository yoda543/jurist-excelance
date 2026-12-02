import "server-only";
import { ROLE_LABELS, STAFF_ROLES } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import type { Client } from "@/types/database";

export function clientDisplayName(c: Pick<Client, "type" | "company_name" | "first_name" | "last_name"> | undefined | null) {
  if (!c) return "—";
  if (c.type === "entreprise" && c.company_name) return c.company_name;
  return [c.first_name, c.last_name].filter(Boolean).join(" ") || c.company_name || "—";
}

/** Résout les noms des clients référencés (une seule requête, soumise à la RLS). */
export async function getClientNames(ids: Array<string | null | undefined>) {
  const unique = [...new Set(ids.filter((v): v is string => !!v))];
  if (unique.length === 0) return new Map<string, string>();
  const supabase = await createClient();
  const { data } = await supabase.from("clients").select("id, type, company_name, first_name, last_name").in("id", unique);
  return new Map((data ?? []).map((c) => [c.id, clientDisplayName(c)]));
}

/** Résout les noms des membres de l'équipe référencés. */
export async function getProfileNames(ids: Array<string | null | undefined>) {
  const unique = [...new Set(ids.filter((v): v is string => !!v))];
  if (unique.length === 0) return new Map<string, string>();
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("id, first_name, last_name, email").in("id", unique);
  return new Map((data ?? []).map((p) => [p.id, [p.first_name, p.last_name].filter(Boolean).join(" ") || p.email]));
}

export type StaffOption = { id: string; name: string; roleLabel: string };

/** Employés actifs pouvant se voir attribuer un dossier (lecture soumise à la RLS). */
export async function getStaffOptions(): Promise<StaffOption[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("id, first_name, last_name, email, role")
    .eq("status", "actif")
    .in("role", [...STAFF_ROLES])
    .order("last_name");
  return (data ?? []).map((p) => ({
    id: p.id,
    name: [p.first_name, p.last_name].filter(Boolean).join(" ") || p.email,
    roleLabel: ROLE_LABELS[p.role],
  }));
}
