"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MailCheck } from "lucide-react";
import { toast } from "sonner";
import { requestPasswordResetAction } from "@/actions/auth";
import { changePasswordAction } from "@/actions/profile";
import { forgotPasswordSchema } from "@/lib/validations/client";
import { passwordChangeSchema, type PasswordChangeInput } from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form-controls";
import { Alert } from "@/components/ui/feedback";
import { applyServerErrors } from "./use-server-errors";

export function ForgotPasswordForm() {
  const [sent, setSent] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ email: string }>({ resolver: zodResolver(forgotPasswordSchema) });

  if (sent) {
    return (
      <div role="status" className="rounded-lg border border-navy/10 bg-white p-8 text-center">
        <MailCheck className="mx-auto size-10 text-gold-700" aria-hidden />
        <p className="mt-4 text-sm text-anthracite">{sent}</p>
        <Link href="/espace-client/connexion" className="mt-6 inline-block text-sm font-medium text-navy underline underline-offset-4">Retour à la connexion</Link>
      </div>
    );
  }
  return (
    <form noValidate className="space-y-5" onSubmit={handleSubmit(async (v) => {
      setErr(null);
      try {
        const res = await requestPasswordResetAction(v);
        if (res.ok) setSent(res.message ?? "E-mail envoyé."); else setErr(res.message);
      } catch { setErr("Erreur réseau. Veuillez réessayer."); }
    })}>
      {err && <Alert tone="danger">{err}</Alert>}
      <Field id="fp-email" label="Adresse e-mail du compte" error={errors.email?.message}>
        <Input id="fp-email" type="email" autoComplete="email" autoFocus {...register("email")} />
      </Field>
      <Button type="submit" size="lg" loading={isSubmitting} className="w-full">Recevoir le lien</Button>
    </form>
  );
}

export function NewPasswordForm({ home }: { home: string }) {
  const router = useRouter();
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<PasswordChangeInput>({ resolver: zodResolver(passwordChangeSchema) });
  return (
    <form noValidate className="space-y-5" onSubmit={handleSubmit(async (v) => {
      try {
        const res = await changePasswordAction(v);
        if (res.ok) { toast.success("Mot de passe enregistré."); router.push(home); }
        else { applyServerErrors(res, setError); toast.error(res.message); }
      } catch { toast.error("Erreur réseau. Veuillez réessayer."); }
    })}>
      <Field id="np" label="Nouveau mot de passe" error={errors.password?.message} hint="10 caractères min., majuscule, minuscule et chiffre.">
        <Input id="np" type="password" autoComplete="new-password" autoFocus {...register("password")} />
      </Field>
      <Field id="np2" label="Confirmation" error={errors.confirmPassword?.message}>
        <Input id="np2" type="password" autoComplete="new-password" {...register("confirmPassword")} />
      </Field>
      <Button type="submit" size="lg" loading={isSubmitting} className="w-full">Enregistrer le mot de passe</Button>
    </form>
  );
}
