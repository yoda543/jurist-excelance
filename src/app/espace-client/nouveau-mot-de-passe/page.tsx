import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthLayout } from "@/components/layout/auth-layout";
import { NewPasswordForm } from "@/components/forms/password-reset-forms";
import { getCurrentProfile } from "@/lib/auth/session";
import { homeForRole } from "@/lib/auth/roles";

export const metadata: Metadata = { title: "Nouveau mot de passe", robots: { index: false } };

/** Atteinte via le lien reçu par e-mail : la session de récupération est déjà ouverte. */
export default async function NewPasswordPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/espace-client/connexion?error=lien_invalide");
  return (
    <AuthLayout eyebrow="Espace client" title="Nouveau mot de passe" intro="Choisissez un mot de passe robuste que vous n'utilisez nulle part ailleurs."
      aside={<p className="font-display text-3xl leading-snug text-ivory">Votre accès reste protégé.</p>}>
      <NewPasswordForm home={homeForRole(profile.role)} />
    </AuthLayout>
  );
}
