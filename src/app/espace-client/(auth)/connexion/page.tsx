import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthLayout } from "@/components/layout/auth-layout";
import { LoginMessages } from "@/components/layout/login-messages";
import { LoginForm } from "@/components/forms/login-form";
import { getCurrentProfile } from "@/lib/auth/session";
import { homeForRole } from "@/lib/auth/roles";

export const metadata: Metadata = { title: "Connexion — Espace client", robots: { index: false } };

export default async function ClientLoginPage(props: PageProps<"/espace-client/connexion">) {
  const sp = await props.searchParams;
  const profile = await getCurrentProfile();
  if (profile?.is_active) redirect(homeForRole(profile.role));

  return (
    <AuthLayout
      eyebrow="Espace client"
      title="Connexion"
      intro="Accédez au suivi de vos dossiers, à vos documents et à vos rendez-vous."
      aside={<p className="font-display text-3xl leading-snug text-ivory">Votre dossier, suivi avec rigueur et en toute confidentialité.</p>}
    >
      <LoginMessages error={typeof sp.error === "string" ? sp.error : undefined} />
      <LoginForm scope="client" next={typeof sp.next === "string" ? sp.next : undefined} />
      <p className="mt-4 text-center text-sm">
        <Link href="/espace-client/mot-de-passe-oublie" className="text-muted underline underline-offset-4 hover:text-navy">Mot de passe oublié ?</Link>
      </p>
      <p className="mt-8 text-center text-sm text-muted">
        Pas encore de compte ?{" "}
        <Link href="/espace-client/inscription" className="font-medium text-navy underline underline-offset-4">Créer un espace client</Link>
      </p>
    </AuthLayout>
  );
}
