import type { Metadata } from "next";
import { AuthLayout } from "@/components/layout/auth-layout";
import { LoginMessages } from "@/components/layout/login-messages";
import { ForgotPasswordForm } from "@/components/forms/password-reset-forms";

export const metadata: Metadata = { title: "Mot de passe oublié", robots: { index: false } };

export default function ForgotPasswordPage() {
  return (
    <AuthLayout eyebrow="Espace client" title="Mot de passe oublié" intro="Saisissez l'adresse e-mail de votre compte : nous vous envoyons un lien pour choisir un nouveau mot de passe."
      aside={<p className="font-display text-3xl leading-snug text-ivory">Retrouvez l&apos;accès à votre espace en quelques instants.</p>}>
      <LoginMessages />
      <ForgotPasswordForm />
    </AuthLayout>
  );
}
