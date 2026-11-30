"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { submitContactAction } from "@/actions/contact";
import { contactSchema, SERVICE_OPTIONS, type ContactInput } from "@/lib/validations/contact";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/form-controls";
import { applyServerErrors } from "./use-server-errors";

export function ContactForm() {
  const [sent, setSent] = useState<string | null>(null);
  const {
    register, handleSubmit, watch, setError, reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: { clientType: "particulier", consent: false, website: "" },
  });
  const clientType = watch("clientType");

  const onSubmit = async (values: ContactInput) => {
    try {
      const result = await submitContactAction(values);
      if (result.ok) {
        setSent(result.message ?? "Demande transmise.");
        reset();
      } else {
        applyServerErrors(result, setError);
        toast.error(result.message);
      }
    } catch {
      toast.error("Erreur réseau. Veuillez réessayer.");
    }
  };

  if (sent) {
    return (
      <div role="status" className="rounded-lg border border-success/20 bg-success-bg p-8 text-center">
        <CheckCircle2 className="mx-auto size-10 text-success" aria-hidden />
        <p className="mt-4 font-display text-2xl text-navy">Merci pour votre message</p>
        <p className="mt-2 text-sm text-anthracite">{sent}</p>
        <Button variant="outline" className="mt-6" onClick={() => setSent(null)}>Envoyer une autre demande</Button>
      </div>
    );
  }

  const err = (k: keyof ContactInput) => errors[k]?.message as string | undefined;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-5 sm:grid-cols-2">
      <fieldset className="sm:col-span-2">
        <legend className="mb-2 text-sm font-medium text-navy">Vous êtes</legend>
        <div className="grid grid-cols-2 gap-3">
          {(["particulier", "entreprise"] as const).map((t) => (
            <label key={t} className="flex cursor-pointer items-center gap-3 rounded-md border border-navy/15 bg-white px-4 py-3 text-sm has-[:checked]:border-navy has-[:checked]:bg-navy/[0.03]">
              <input type="radio" value={t} {...register("clientType")} className="accent-navy" />
              {t === "particulier" ? "Un particulier" : "Une entreprise"}
            </label>
          ))}
        </div>
      </fieldset>

      <Field id="fullName" label="Nom complet" required error={err("fullName")}>
        <Input id="fullName" autoComplete="name" aria-invalid={!!errors.fullName} {...register("fullName")} />
      </Field>
      {clientType === "entreprise" ? (
        <Field id="companyName" label="Entreprise" error={err("companyName")}>
          <Input id="companyName" autoComplete="organization" {...register("companyName")} />
        </Field>
      ) : <div className="hidden sm:block" />}
      <Field id="email" label="E-mail" required error={err("email")}>
        <Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register("email")} />
      </Field>
      <Field id="phone" label="Téléphone" error={err("phone")} hint="Ex. +225 07 00 00 00 00">
        <Input id="phone" type="tel" autoComplete="tel" aria-invalid={!!errors.phone} {...register("phone")} />
      </Field>
      <Field id="serviceInterest" label="Domaine concerné" required error={err("serviceInterest")} className="sm:col-span-2">
        <Select id="serviceInterest" defaultValue="" aria-invalid={!!errors.serviceInterest} {...register("serviceInterest")}>
          <option value="" disabled>Sélectionnez…</option>
          {SERVICE_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
        </Select>
      </Field>
      <Field id="message" label="Votre demande" required error={err("message")} className="sm:col-span-2">
        <Textarea id="message" rows={6} aria-invalid={!!errors.message} placeholder="Décrivez brièvement votre situation et vos attentes." {...register("message")} />
      </Field>

      {/* Champ piège invisible pour les robots */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="website">Site web</label>
        <input id="website" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      <div className="sm:col-span-2">
        <label className="flex items-start gap-3 text-sm text-anthracite">
          <Checkbox aria-invalid={!!errors.consent} {...register("consent")} />
          <span>J&apos;accepte que mes informations soient utilisées par le cabinet pour traiter ma demande et me recontacter.</span>
        </label>
        {errors.consent && <p role="alert" className="mt-1.5 text-xs font-medium text-danger">{errors.consent.message}</p>}
      </div>

      <div className="sm:col-span-2">
        <Button type="submit" size="lg" loading={isSubmitting} className="w-full sm:w-auto">Envoyer ma demande</Button>
      </div>
    </form>
  );
}
