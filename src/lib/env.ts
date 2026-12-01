/**
 * Variables d'environnement publiques (exposées au navigateur).
 * Les clés secrètes ne sont JAMAIS lues ici : voir src/lib/supabase/admin.ts.
 */
export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  // Clé publique : « publishable » (sb_publishable_…) ou, à défaut, l'ancienne clé « anon ».
  supabaseAnonKey:
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
};

export const isSupabaseConfigured = Boolean(env.supabaseUrl && env.supabaseAnonKey);

export const SUPABASE_NOT_CONFIGURED_MESSAGE =
  "Le service n'est pas encore configuré (variables Supabase manquantes). Contactez l'administrateur.";
