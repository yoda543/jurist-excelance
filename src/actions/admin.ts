"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentProfile } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "./types";

const STAFF = ["super_admin", "admin", "juriste", "assistant"];

const leadUpdateSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["nouveau", "contacte", "qualifie", "converti", "perdu"]),
  notes: z.string().trim().max(5000).optional().or(z.literal("")),
});

/**
 * Modifie le statut et les notes internes d'une demande.
 * Le contrôle d'accès final est assuré par la RLS : sans droit sur la ligne, aucune modification n'a lieu.
 */
export async function updateLeadAction(input: z.input<typeof leadUpdateSchema>): Promise<ActionResult> {
  const profile = await getCurrentProfile();
  if (!profile || !profile.is_active || !STAFF.includes(profile.role)) {
    return { ok: false, message: "Accès non autorisé." };
  }
  const parsed = leadUpdateSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Données invalides." };
  const d = parsed.data;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("leads")
    .update({
      status: d.status,
      notes: d.notes || null,
      converted_at: d.status === "converti" ? new Date().toISOString() : null,
    })
    .eq("id", d.id)
    .select("id");
  if (error) {
    console.error("[admin] mise à jour demande échouée", error.code, error.message);
    return { ok: false, message: "La mise à jour a échoué." };
  }
  if (!data || data.length === 0) return { ok: false, message: "Demande introuvable ou accès non autorisé." };

  revalidatePath("/administration/prospects");
  revalidatePath(`/administration/prospects/${d.id}`);
  revalidatePath("/administration/dashboard");
  return { ok: true, message: "Demande mise à jour." };
}
