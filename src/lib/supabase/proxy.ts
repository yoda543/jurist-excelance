import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { env, isSupabaseConfigured } from "@/lib/env";

const CLIENT_PUBLIC = ["/espace-client/connexion", "/espace-client/inscription", "/espace-client/mot-de-passe-oublie"];
const ADMIN_PUBLIC = ["/administration/connexion"];

function isProtected(pathname: string) {
  if (pathname.startsWith("/espace-client")) {
    return !CLIENT_PUBLIC.some((p) => pathname.startsWith(p)) ? "client" : null;
  }
  if (pathname.startsWith("/administration")) {
    return !ADMIN_PUBLIC.some((p) => pathname.startsWith(p)) ? "admin" : null;
  }
  return null;
}

/**
 * Rafraîchit la session Supabase à chaque requête et redirige les visiteurs
 * non authentifiés hors des zones protégées. Le contrôle des RÔLES est fait
 * côté serveur dans les layouts (requireRole) et en base par la RLS.
 */
export async function updateSession(request: NextRequest) {
  const zone = isProtected(request.nextUrl.pathname);

  if (!isSupabaseConfigured) {
    if (!zone) return NextResponse.next({ request });
    const url = request.nextUrl.clone();
    url.pathname = zone === "admin" ? "/administration/connexion" : "/espace-client/connexion";
    url.search = "";
    return NextResponse.redirect(url);
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(env.supabaseUrl, env.supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  // Ne rien exécuter entre createServerClient et getClaims (recommandation Supabase).
  const { data } = await supabase.auth.getClaims();
  const isAuthenticated = Boolean(data?.claims?.sub);

  if (zone && !isAuthenticated) {
    const url = request.nextUrl.clone();
    url.pathname = zone === "admin" ? "/administration/connexion" : "/espace-client/connexion";
    url.search = "";
    url.searchParams.set("next", request.nextUrl.pathname);
    const redirect = NextResponse.redirect(url);
    response.cookies.getAll().forEach((c) => redirect.cookies.set(c));
    return redirect;
  }

  return response;
}
