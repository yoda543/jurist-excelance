#!/usr/bin/env node
/**
 * Vérifie la connexion site <-> Supabase. LECTURE SEULE par défaut.
 * Lit .env.local (jamais affiché) : aucune clé n'est imprimée.
 *   node scripts/check-supabase.mjs
 * Aucune écriture n'est effectuée par ce script.
 */
import { readFileSync, existsSync } from "node:fs";

const file = [".env.local", ".env"].find((f) => existsSync(f));
const env = { ...process.env };
if (file) {
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !(m[1] in env)) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
const url = (env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const pub = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const secret = env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY || "";

let failed = 0;
const ok = (m) => console.log(`  OK   ${m}`);
const ko = (m) => { failed++; console.log(`  ECHEC ${m}`); };
const h = (k) => ({ apikey: k, ...(k.startsWith("eyJ") ? { Authorization: `Bearer ${k}` } : {}) });

console.log(`Configuration (${file ?? "variables d'environnement"})`);
/^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(url) ? ok("NEXT_PUBLIC_SUPABASE_URL valide") : ko("NEXT_PUBLIC_SUPABASE_URL absente ou invalide");
pub ? ok("clé publique présente") : ko("clé publique absente (NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)");
secret ? ok("clé secrète présente (serveur uniquement)") : console.log("  --   clé secrète absente (facultatif pour ce test)");
if (env.NEXT_PUBLIC_SUPABASE_SECRET_KEY || env.NEXT_PUBLIC_SERVICE_ROLE_KEY) ko("une clé secrète est préfixée NEXT_PUBLIC_ : elle serait exposée au navigateur !");
if (pub.startsWith("sb_secret_") || (pub.startsWith("eyJ") && JSON.parse(Buffer.from(pub.split(".")[1], "base64url")).role === "service_role"))
  ko("la clé « publique » est en réalité une clé secrète — remplacez-la immédiatement");
if (failed) process.exit(1);

async function get(path, key) {
  const r = await fetch(url + path, { headers: h(key) });
  return { status: r.status, body: await r.text() };
}
console.log("\nTests réseau (lecture seule)");
try {
  const a = await get("/auth/v1/settings", pub);
  a.status === 200 ? ok("Auth joignable") : ko(`Auth : HTTP ${a.status}`);
  if (a.status === 200) {
    const s = JSON.parse(a.body);
    console.log(`       inscriptions e-mail : ${s.external?.email ? "activées" : "désactivées"} ; confirmation e-mail auto : ${s.mailer_autoconfirm ? "OUI (à désactiver)" : "non"}`);
  }
  const t = await get("/rest/v1/testimonials?select=id&limit=1", pub);
  t.status === 200 ? ok("API REST + migrations : table testimonials lisible (anon)") : ko(`REST testimonials : HTTP ${t.status} (${t.body.slice(0, 120)})`);
  const c = await get("/rest/v1/clients?select=id&limit=1", pub);
  (c.status === 200 && c.body === "[]") || c.status === 401 || c.status === 403 ? ok("RLS : clients inaccessible pour anon (refusé)") : ko(`RLS clients : HTTP ${c.status} — des données seraient exposées : ${c.body.slice(0, 80)}`);
  const l = await get("/rest/v1/leads?select=id&limit=1", pub);
  l.body === "[]" || l.status === 401 || l.status === 403 ? ok("RLS : leads non lisibles par anon") : ko(`leads lisibles par anon : ${l.body.slice(0, 80)}`);
  if (secret) {
    const s = await get("/rest/v1/settings?select=key&limit=1", secret);
    s.status === 200 ? ok("clé secrète valide (accès serveur)") : ko(`clé secrète : HTTP ${s.status}`);
  }
} catch (e) {
  ko(`réseau : ${e.message}`);
}
console.log(failed ? `\n${failed} échec(s).` : "\nTout est conforme.");
process.exit(failed ? 1 : 0);
