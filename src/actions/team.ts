"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentProfile } from "@/lib/auth/session";
import { ADMIN_ROLES, STAFF_ROLES } from "@/lib/auth/roles";
import { env } from "@/lib/env";
import { createAdminClient, isServiceRoleConfigured } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { AppRole } from "@/types/database";
import type { ActionResult } from "./types";

async function requireAdminProfile() {
  const profile = await getCurrentProfile();
  if (!profile || !profile.is_active || !(ADMIN_ROLES as readonly AppRole[]).includes(profile.role)) return null;
  return profile;
}

const assignSchema = z.object({
  caseId: z.string().uuid(),
  userId: z.string().uuid().nullable(),
});

/**
 * Attribue (ou retire) le responsable d'un dossier. Réservé aux administrateurs.
 * La règle est aussi imposée en base (déclencheur guard_assignment) : un autre rôle ne peut pas la contourner.
 */
export async function assignCaseAction(input: z.input<typeof assignSchema>): Promise<ActionResult> {
  if (!(await requireAdminProfile())) return { ok: false, message: "Seul un administrateur peut attribuer un dossier." };
  const parsed = assignSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Données invalides." };
  const { caseId, userId } = parsed.data;

  const supabase = await createClient();
  if (userId) {
    const { data: target } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", userId)
      .eq("status", "actif")
      .in("role", [...STAFF_ROLES])
      .maybeSingle();
    if (!target) return { ok: false, message: "Cet employé n'existe pas ou n'est plus actif." };
  }

  const { data, error } = await supabase.from("cases").update({ assigned_to: userId }).eq("id", caseId).select("id");
  if (error) {
    console.error("[team] attribution échouée", error.code, error.message);
    return { ok: false, message: "L'attribution a échoué." };
  }
  if (!data || data.length === 0) return { ok: false, message: "Dossier introuvable ou accès non autorisé." };

  revalidatePath("/administration/dossiers");
  revalidatePath("/administration/suivi");
  revalidatePath("/administration/dashboard");
  return { ok: true, message: userId ? "Dossier attribué." : "Attribution retirée." };
}

const inviteSchema = z.object({
  email: z.string().trim().toLowerCase().email("Adresse e-mail invalide.").max(254),
  firstName: z.string().trim().min(1, "Prénom requis.").max(80),
  lastName: z.string().trim().min(1, "Nom requis.").max(80),
  role: z.enum(["super_admin", "admin", "juriste", "assistant", "comptable"]),
  jobTitle: z.string().trim().min(2, "Fonction requise.").max(120),
  department: z.string().trim().max(120).optional().or(z.literal("")),
});

/**
 * Invite un collaborateur par e-mail et lui attribue son rôle.
 * Nécessite la clé secrète serveur et un SMTP configuré. Réservé aux administrateurs ;
 * seul un super administrateur peut créer un super administrateur.
 */
export async function inviteEmployeeAction(input: z.input<typeof inviteSchema>): Promise<ActionResult> {
  const actor = await requireAdminProfile();
  if (!actor) return { ok: false, message: "Seul un administrateur peut inviter un collaborateur." };
  const parsed = inviteSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Vérifiez les champs du formulaire.", fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const d = parsed.data;
  if (d.role === "super_admin" && actor.role !== "super_admin") {
    return { ok: false, message: "Seul un super administrateur peut créer un super administrateur." };
  }
  if (!isServiceRoleConfigured()) {
    return { ok: false, message: "L'invitation nécessite la clé secrète serveur (SUPABASE_SECRET_KEY), non configurée." };
  }

  const admin = createAdminClient();
  const { data: invited, error: inviteError } = await admin.auth.admin.inviteUserByEmail(d.email, {
    data: { first_name: d.firstName, last_name: d.lastName },
    redirectTo: `${env.siteUrl}/auth/confirm`,
  });
  if (inviteError || !invited?.user) {
    console.error("[team] invitation échouée", inviteError?.status, inviteError?.message);
    return { ok: false, message: "L'invitation n'a pas pu être envoyée (compte existant ou envoi d'e-mail indisponible)." };
  }

  const { error: roleError } = await admin.rpc("promote_to_staff", {
    p_email: d.email,
    p_role: d.role,
    p_job_title: d.jobTitle,
    p_department: d.department || null,
  });
  if (roleError) {
    console.error("[team] attribution du rôle échouée", roleError.code, roleError.message);
    // Évite de laisser un compte client orphelin
    await admin.auth.admin.deleteUser(invited.user.id);
    return { ok: false, message: "Le rôle n'a pas pu être attribué : l'invitation a été annulée." };
  }

  revalidatePath("/administration/employes");
  return { ok: true, message: `Invitation envoyée à ${d.email}.` };
}
