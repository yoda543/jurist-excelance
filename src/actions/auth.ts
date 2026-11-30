"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { env, isSupabaseConfigured, SUPABASE_NOT_CONFIGURED_MESSAGE } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { homeForRole, isStaffRole } from "@/lib/auth/roles";
import { loginSchema, signupSchema } from "@/lib/validations/auth";
import { forgotPasswordSchema } from "@/lib/validations/client";
import { safeRedirectPath } from "@/lib/utils";
import type { ActionResult } from "./types";

function translateAuthError(message: string) {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "E-mail ou mot de passe incorrect.";
  if (m.includes("email not confirmed")) return "Veuillez confirmer votre adresse e-mail avant de vous connecter.";
  if (m.includes("already registered") || m.includes("already been registered"))
    return "Un compte existe déjà avec cette adresse e-mail.";
  if (m.includes("rate limit") || m.includes("too many"))
    return "Trop de tentatives. Veuillez patienter quelques minutes.";
  if (m.includes("weak") || m.includes("password"))
    return "Mot de passe refusé : choisissez un mot de passe plus robuste.";
  return "Une erreur est survenue. Veuillez réessayer.";
}

export async function signInAction(
  input: z.input<typeof loginSchema> & { scope: "client" | "admin"; next?: string },
): Promise<ActionResult> {
  if (!isSupabaseConfigured) return { ok: false, message: SUPABASE_NOT_CONFIGURED_MESSAGE };

  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Formulaire invalide.", fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error || !data.user) return { ok: false, message: translateAuthError(error?.message ?? "") };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, is_active")
    .eq("id", data.user.id)
    .maybeSingle();

  if (!profile || !profile.is_active) {
    await supabase.auth.signOut();
    return { ok: false, message: "Ce compte est désactivé ou incomplet. Contactez le cabinet." };
  }

  const staff = isStaffRole(profile.role);
  if (input.scope === "admin" && !staff) {
    await supabase.auth.signOut();
    return { ok: false, message: "Accès réservé à l'équipe du cabinet. Utilisez l'espace client." };
  }

  const zonePrefix = staff ? "/administration" : "/espace-client";
  const next = safeRedirectPath(input.next, homeForRole(profile.role));
  redirect(next.startsWith(zonePrefix) ? next : homeForRole(profile.role));
}

export async function signUpAction(input: z.input<typeof signupSchema>): Promise<ActionResult> {
  if (!isSupabaseConfigured) return { ok: false, message: SUPABASE_NOT_CONFIGURED_MESSAGE };

  const parsed = signupSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Formulaire invalide.", fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const d = parsed.data;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: d.email,
    password: d.password,
    options: {
      emailRedirectTo: `${env.siteUrl}/auth/callback?next=/espace-client/dashboard`,
      // Métadonnées descriptives uniquement : le rôle est toujours fixé à "client" en base.
      data: {
        first_name: d.firstName,
        last_name: d.lastName,
        phone: d.phone || null,
        client_type: d.clientType,
        company_name: d.clientType === "entreprise" ? d.companyName : null,
      },
    },
  });

  if (error) return { ok: false, message: translateAuthError(error.message) };

  if (data.session) redirect("/espace-client/dashboard");

  return {
    ok: true,
    message:
      "Votre compte a été créé. Un e-mail de confirmation vient de vous être envoyé : cliquez sur le lien qu'il contient pour activer votre accès.",
  };
}

export async function signOutAction(formData: FormData) {
  const scope = formData.get("scope") === "admin" ? "admin" : "client";
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect(scope === "admin" ? "/administration/connexion" : "/espace-client/connexion");
}

/** Envoi du lien de réinitialisation. Réponse identique que le compte existe ou non. */
export async function requestPasswordResetAction(input: z.input<typeof forgotPasswordSchema>): Promise<ActionResult> {
  if (!isSupabaseConfigured) return { ok: false, message: SUPABASE_NOT_CONFIGURED_MESSAGE };
  const parsed = forgotPasswordSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Adresse e-mail invalide.", fieldErrors: z.flattenError(parsed.error).fieldErrors };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${env.siteUrl}/auth/callback?next=/espace-client/nouveau-mot-de-passe`,
  });
  if (error && /rate|too many/i.test(error.message)) {
    return { ok: false, message: "Trop de tentatives. Veuillez patienter quelques minutes." };
  }
  return {
    ok: true,
    message: "Si un compte existe pour cette adresse, un e-mail contenant un lien de réinitialisation vient d'être envoyé.",
  };
}
