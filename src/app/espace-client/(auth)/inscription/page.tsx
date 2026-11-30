import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthLayout } from "@/components/layout/auth-layout";
import { LoginMessages } from "@/components/layout/login-messages";
import { SignupForm } from "@/components/forms/signup-form";
import { getCurrentProfile } from "@/lib/auth/session";
import { homeForRole } from "@/lib/auth/roles";

export const metadata: Metadata = { title: "Créer un espace client", robots: { index: false } };

export default async function SignupPage() {
  const profile = await getCurrentProfile();
  if (profile?.is_active) redirect(homeForRole(profile.role));

  return (
    <AuthLayout
      eyebrow="Espace client"
      title="Créer votre espace"
      intro="Quelques informations suffisent. Vous recevrez un e-mail pour confirmer votre adresse."
      aside={
        <ul className="space-y-4 text-sm">
          <li>— Suivi de l&apos;avancement de vos dossiers</li>
          <li>— Documents mis à disposition par le cabinet</li>
          <li>— Demandes de rendez-vous en ligne</li>
        </ul>
      }
    >
      <LoginMessages />
      <SignupForm />
      <p className="mt-8 text-center text-sm text-muted">
        Déjà inscrit ?{" "}
        <Link href="/espace-client/connexion" className="font-medium text-navy underline underline-offset-4">Se connecter</Link>
      </p>
    </AuthLayout>
  );
}
