import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { isStaffRole } from "@/lib/auth/roles";
import type { AppRole, Profile } from "@/types/database";

export type SessionProfile = Profile;

/** Profil de l'utilisateur connecté (mis en cache pour la durée de la requête). */
export const getCurrentProfile = cache(async (): Promise<SessionProfile | null> => {
  // Toujours évalué à la requête : une page dépendant de la session n'est jamais pré-rendue.
  await connection();
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return profile ?? null;
});

/**
 * Garde serveur : exige un utilisateur actif ayant l'un des rôles donnés.
 * À appeler dans les layouts / pages / actions protégés.
 */
export async function requireRole(allowed: readonly AppRole[], loginPath: string) {
  const profile = await getCurrentProfile();
  if (!profile) redirect(loginPath);
  if (!profile.is_active) redirect(`${loginPath}?error=compte_inactif`);
  if (!allowed.includes(profile.role)) {
    redirect(isStaffRole(profile.role) ? "/administration/dashboard" : "/espace-client/dashboard");
  }
  return profile;
}
