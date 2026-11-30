import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/session";

/** Fiche client de l'utilisateur connecté (null pour un compte interne). */
export const getCurrentClient = cache(async () => {
  const profile = await getCurrentProfile();
  if (!profile || profile.role !== "client") return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("clients")
    .select("id, type, first_name, last_name, company_name, email, phone")
    .eq("profile_id", profile.id)
    .maybeSingle();
  return data;
});
