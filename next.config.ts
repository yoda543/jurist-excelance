import type { NextConfig } from "next";

// Rappel à la compilation : sans domaine définitif, les URL canoniques et le plan du site pointent vers localhost.
if (process.env.NODE_ENV === "production" && !process.env.NEXT_PUBLIC_SITE_URL) {
  console.warn("\n⚠  NEXT_PUBLIC_SITE_URL n'est pas défini : renseignez le domaine définitif avant la mise en ligne (SEO, partages, plan du site).\n");
}

const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // Force HTTPS pendant 2 ans (ignoré par les navigateurs en HTTP local)
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" }],
  },
  // Anciennes adresses de services (catalogue précédent) → rubriques actuelles
  async redirects() {
    const legacy: Record<string, string> = {
      "creation-entreprise": "coaching-developpement",
      "gestion-documentaire": "assistance-administrative",
      "suivi-administratif": "assistance-administrative",
      "dossiers-financement": "dossiers-pret-bancaire",
      "negociation-reglement-amiable": "assistance-administrative",
    };
    return Object.entries(legacy).map(([from, to]) => ({
      source: `/services/${from}`,
      destination: `/services/${to}`,
      permanent: true,
    }));
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
