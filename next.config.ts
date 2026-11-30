import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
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
