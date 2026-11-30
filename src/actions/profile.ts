"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/session";
import { passwordChangeSchema } from "@/lib/validations/auth";
import { appointmentRequestSchema, profileSchema } from "@/lib/validations/profile";
import type { ActionResult } from "./types";

const NOT_AUTH: ActionResult = { ok: false, message: "Session expirée. Veuillez vous reconnecter." };

export async function updateProfileAction(input: z.input<typeof profileSchema>): Promise<ActionResult> {
  const profile = await getCurrentProfile();
  if (!profile) return NOT_AUTH;

  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Formulaire invalide.", fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const d = parsed.data;
  const supabase = await createClient();

  const { error } = await supabase
    .from("profiles")
    .update({ first_name: d.firstName, last_name: d.lastName, phone: d.phone || null })
    .eq("id", profile.id);
  if (error) return { ok: false, message: "La mise à jour du profil a échoué." };

  if (profile.role === "client") {
    const { error: clientError } = await supabase
      .from("clients")
      .update({
        first_name: d.firstName,
        last_name: d.lastName,
        phone: d.phone || null,
        address: d.address || null,
        city: d.city || null,
      })
      .eq("profile_id", profile.id);
    if (clientError) return { ok: false, message: "La mise à jour des coordonnées a échoué." };
  }

  revalidatePath("/", "layout");
  return { ok: true, message: "Profil mis à jour." };
}

export async function changePasswordAction(input: z.input<typeof passwordChangeSchema>): Promise<ActionResult> {
  const profile = await getCurrentProfile();
  if (!profile) return NOT_AUTH;
  const parsed = passwordChangeSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Formulaire invalide.", fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    return {
      ok: false,
      message: error.message.toLowerCase().includes("same")
        ? "Le nouveau mot de passe doit être différent de l'ancien."
        : "Le changement de mot de passe a échoué.",
    };
  }
  return { ok: true, message: "Mot de passe modifié." };
}

/** Les horaires sont saisis à l'heure d'Abidjan (GMT, sans heure d'été). */
function abidjanLocalToIso(value: string) {
  const withSeconds = value.length === 16 ? `${value}:00` : value;
  return new Date(/[zZ]|[+-]\d\d:\d\d$/.test(withSeconds) ? withSeconds : `${withSeconds}Z`).toISOString();
}

export async function requestAppointmentAction(
  input: z.input<typeof appointmentRequestSchema>,
): Promise<ActionResult> {
  const profile = await getCurrentProfile();
  if (!profile || profile.role !== "client") return NOT_AUTH;

  const parsed = appointmentRequestSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Formulaire invalide.", fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const scheduledAt = abidjanLocalToIso(parsed.data.scheduledAt);
  if (new Date(scheduledAt).getTime() < Date.now() + 60 * 60 * 1000) {
    return { ok: false, message: "Choisissez une date au moins une heure dans le futur.", fieldErrors: { scheduledAt: ["Date trop proche"] } };
  }

  const supabase = await createClient();
  const { data: clientId } = await supabase.rpc("current_client_id");
  if (!clientId) return { ok: false, message: "Fiche client introuvable. Contactez le cabinet." };

  const { error } = await supabase.from("appointments").insert({
    client_id: clientId,
    subject: parsed.data.subject,
    mode: parsed.data.mode,
    scheduled_at: scheduledAt,
    notes: parsed.data.notes || null,
    status: "demande",
    requested_by: profile.id,
  });
  if (error) {
    console.error("[rendez-vous] insertion échouée", error.code, error.message);
    return { ok: false, message: "La demande de rendez-vous n'a pas pu être enregistrée." };
  }

  revalidatePath("/espace-client/rendez-vous");
  revalidatePath("/espace-client/dashboard");
  return { ok: true, message: "Demande envoyée. Le cabinet vous confirmera le créneau." };
}
