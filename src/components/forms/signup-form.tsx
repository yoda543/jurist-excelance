"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MailCheck } from "lucide-react";
import { signUpAction } from "@/actions/auth";
import { signupSchema, type SignupInput } from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input } from "@/components/ui/form-controls";
import { Alert } from "@/components/ui/feedback";
import { applyServerErrors, isRedirectError } from "./use-server-errors";

export function SignupForm() {
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const { register, handleSubmit, watch, setError, formState: { errors, isSubmitting } } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: { clientType: "particulier", acceptTerms: false },
  });
  const clientType = watch("clientType");

  const onSubmit = async (values: SignupInput) => {
    setFormError(null);
    try {
      const result = await signUpAction(values);
      if (result.ok) setDone(result.message ?? "Compte créé.");
      else {
        applyServerErrors(result, setError);
        setFormError(result.message);
      }
    } catch (e) {
      if (isRedirectError(e)) throw e;
      setFormError("Erreur réseau. Veuillez réessayer.");
    }
  };

  if (done) {
    return (
      <div role="status" className="rounded-lg border border-navy/10 bg-white p-8 text-center">
        <MailCheck className="mx-auto size-10 text-gold-700" aria-hidden />
        <p className="mt-4 font-display text-2xl text-navy">Vérifiez votre boîte e-mail</p>
        <p className="mt-2 text-sm text-muted">{done}</p>
        <Link href="/espace-client/connexion" className="mt-6 inline-block text-sm font-medium text-navy underline underline-offset-4">Aller à la connexion</Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-5 sm:grid-cols-2">
      {formError && <Alert tone="danger" className="sm:col-span-2">{formError}</Alert>}
      <fieldset className="sm:col-span-2">
        <legend className="mb-2 text-sm font-medium text-navy">Type de compte</legend>
        <div className="grid grid-cols-2 gap-3">
          {(["particulier", "entreprise"] as const).map((t) => (
            <label key={t} className="flex cursor-pointer items-center gap-3 rounded-md border border-navy/15 bg-white px-4 py-3 text-sm has-[:checked]:border-navy has-[:checked]:bg-navy/[0.03]">
              <input type="radio" value={t} {...register("clientType")} className="accent-navy" />
              {t === "particulier" ? "Particulier" : "Entreprise"}
            </label>
          ))}
        </div>
      </fieldset>
      {clientType === "entreprise" && (
        <Field id="companyName" label="Raison sociale" required error={errors.companyName?.message} className="sm:col-span-2">
          <Input id="companyName" autoComplete="organization" aria-invalid={!!errors.companyName} {...register("companyName")} />
        </Field>
      )}
      <Field id="firstName" label="Prénom" required error={errors.firstName?.message}>
        <Input id="firstName" autoComplete="given-name" aria-invalid={!!errors.firstName} {...register("firstName")} />
      </Field>
      <Field id="lastName" label="Nom" required error={errors.lastName?.message}>
        <Input id="lastName" autoComplete="family-name" aria-invalid={!!errors.lastName} {...register("lastName")} />
      </Field>
      <Field id="email" label="Adresse e-mail" required error={errors.email?.message}>
        <Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register("email")} />
      </Field>
      <Field id="phone" label="Téléphone" error={errors.phone?.message}>
        <Input id="phone" type="tel" autoComplete="tel" aria-invalid={!!errors.phone} {...register("phone")} />
      </Field>
      <Field id="password" label="Mot de passe" required error={errors.password?.message} hint="10 caractères min., avec majuscule, minuscule et chiffre.">
        <Input id="password" type="password" autoComplete="new-password" aria-invalid={!!errors.password} {...register("password")} />
      </Field>
      <Field id="confirmPassword" label="Confirmation" required error={errors.confirmPassword?.message}>
        <Input id="confirmPassword" type="password" autoComplete="new-password" aria-invalid={!!errors.confirmPassword} {...register("confirmPassword")} />
      </Field>
      <div className="sm:col-span-2">
        <label className="flex items-start gap-3 text-sm text-anthracite">
          <Checkbox aria-invalid={!!errors.acceptTerms} {...register("acceptTerms")} />
          <span>J&apos;accepte que mes données soient traitées par le cabinet dans le cadre de la gestion de mon espace client.</span>
        </label>
        {errors.acceptTerms && <p role="alert" className="mt-1.5 text-xs font-medium text-danger">{errors.acceptTerms.message}</p>}
      </div>
      <Button type="submit" size="lg" loading={isSubmitting} className="w-full sm:col-span-2">Créer mon espace</Button>
    </form>
  );
}
