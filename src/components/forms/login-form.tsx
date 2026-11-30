"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { signInAction } from "@/actions/auth";
import { loginSchema, type LoginInput } from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form-controls";
import { Alert } from "@/components/ui/feedback";
import { applyServerErrors, isRedirectError } from "./use-server-errors";

export function LoginForm({ scope, next }: { scope: "client" | "admin"; next?: string }) {
  const [formError, setFormError] = useState<string | null>(null);
  const [show, setShow] = useState(false);
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginInput) => {
    setFormError(null);
    try {
      const result = await signInAction({ ...values, scope, next });
      if (result && !result.ok) {
        applyServerErrors(result, setError);
        setFormError(result.message);
      }
    } catch (e) {
      if (isRedirectError(e)) throw e;
      setFormError("Erreur réseau. Veuillez réessayer.");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      {formError && <Alert tone="danger">{formError}</Alert>}
      <Field id="email" label="Adresse e-mail" error={errors.email?.message}>
        <Input id="email" type="email" autoComplete="email" autoFocus aria-invalid={!!errors.email} {...register("email")} />
      </Field>
      <Field id="password" label="Mot de passe" error={errors.password?.message}>
        <div className="relative">
          <Input id="password" type={show ? "text" : "password"} autoComplete="current-password" className="pr-11" aria-invalid={!!errors.password} {...register("password")} />
          <button type="button" onClick={() => setShow((v) => !v)} className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted hover:text-navy" aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"}>
            {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </Field>
      <Button type="submit" size="lg" loading={isSubmitting} className="w-full">Se connecter</Button>
    </form>
  );
}
