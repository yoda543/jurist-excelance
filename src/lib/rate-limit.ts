import "server-only";

/**
 * Limiteur en mémoire (fenêtre glissante) — première barrière côté serveur.
 * En hébergement « serverless » chaque instance a sa propre mémoire : cette
 * limite n'est donc qu'un complément. La protection de référence est dans la
 * base (déclencheur leads_abuse_guard) : elle s'applique aussi aux appels
 * directs à l'API Supabase et ne peut pas être contournée.
 */
const hits = new Map<string, number[]>();

export function rateLimit(key: string, { limit, windowMs }: { limit: number; windowMs: number }) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return { ok: false as const, retryAfterMs: windowMs - (now - recent[0]!) };
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  return { ok: true as const };
}
