import "server-only";
import { createClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";
import type { Database } from "@/types/database";

/**
 * Client "service_role" — CONTOURNE LA RLS.
 * À n'utiliser que dans du code serveur, après avoir vérifié les droits de
 * l'appelant (ex. requireRole(["super_admin", "admin"])).
 * Le module "server-only" fait échouer la compilation s'il est importé côté client.
 */
export function createAdminClient() {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!env.supabaseUrl || !serviceKey) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY n'est pas configurée.");
  }
  return createClient<Database>(env.supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export const isServiceRoleConfigured = () => Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
