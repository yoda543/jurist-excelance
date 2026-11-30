import "server-only";
import { createClient } from "@supabase/supabase-js";
import { env, isSupabaseConfigured } from "@/lib/env";
import type { Database } from "@/types/database";

/**
 * Client anonyme sans cookies, pour les contenus publics (partenaires publiés,
 * actualités publiées). Permet la mise en cache statique (ISR) des pages.
 */
export function createPublicClient() {
  if (!isSupabaseConfigured) return null;
  return createClient<Database>(env.supabaseUrl, env.supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function publicAssetUrl(path: string | null | undefined) {
  if (!path || !env.supabaseUrl) return null;
  return `${env.supabaseUrl}/storage/v1/object/public/public-assets/${path.split("/").map(encodeURIComponent).join("/")}`;
}
