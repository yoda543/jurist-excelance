"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { submitContactAction } from "@/actions/contact";
import { contactSchema, REQUEST_TYPES, type ContactInput } from "@/lib/validations/contact";
import { CATEGORY_LABELS, SERVICE_CATEGORIES, type ServiceCategory } from "@/content/services";
import { BIG_ITI_URL, bigItiDomains, type BigItiSubcategory } from "@/content/big-iti";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/form-controls";
import { cn } from "@/lib/utils";
import { applyServerErrors } from "./use-server-errors";

type Props = { defaultCategory?: ServiceCategory; defaultSubcategory?: BigItiSubcategory; defaultType?: ContactInput["requestType"] };

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

const radioCard =
  "flex cursor-pointer items-center gap-3 rounded-md border border-navy/15 bg-white px-4 py-3 text-sm transition-colors hover:border-navy/30 has-[:checked]:border-navy has-[:checked]:bg-navy/[0.03] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gold/40";

export function ContactForm({ defaultCategory, defaultSubcategory, defaultType = "information" }: Props) {
  const [sent, setSent] = useState<string | null>(null);
  const defaults: Partial<ContactInput> = {
    requestType: defaultType,
    clientType: "particulier",
    consent: false,
    website: "",
    serviceCategory: defaultCategory,
    bigItiSubcategory: defaultCategory === "solutions_digitales" ? defaultSubcategory ?? "" : "",
    preferredMode: "presentiel",
  };
  const {
    register, handleSubmit, watch, setError, reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({ resolver: zodResolver(contactSchema), defaultValues: defaults });
  const clientType = watch("clientType");
  const requestType = watch("requestType");
  const serviceCategory = watch("serviceCategory");
  const isBigIti = serviceCategory === "solutions_digitales";

  const onSubmit = async (values: ContactInput) => {
    try {
      const result = await submitContactAction(values);
      if (result.ok) {
        setSent(result.message ?? "Demande transmise.");
        reset(defaults);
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
        <legend className="mb-2 text-sm font-medium text-navy">Vous souhaitez</legend>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {REQUEST_TYPES.map((t) => (
            <label key={t.value} className={radioCard}>
              <input type="radio" value={t.value} {...register("requestType")} className="accent-navy" />
              {t.label}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="sm:col-span-2">
        <legend className="mb-2 text-sm font-medium text-navy">Vous êtes</legend>
        <div className="grid grid-cols-2 gap-3">
          {(["particulier", "entreprise"] as const).map((t) => (
            <label key={t} className={radioCard}>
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
        <Field id="companyName" label="Entreprise / organisation" error={err("companyName")}>
          <Input id="companyName" autoComplete="organization" {...register("companyName")} />
        </Field>
      ) : <div className="hidden sm:block" />}
      <Field id="email" label="E-mail" required error={err("email")}>
        <Input id="email" type="email" autoComplete="email" inputMode="email" aria-invalid={!!errors.email} {...register("email")} />
      </Field>
      <Field id="phone" label="Téléphone / WhatsApp" error={err("phone")} hint="Ex. +225 07 00 00 00 00">
        <Input id="phone" type="tel" autoComplete="tel" inputMode="tel" aria-invalid={!!errors.phone} {...register("phone")} />
      </Field>
      <Field id="serviceCategory" label="Catégorie de votre demande" required error={err("serviceCategory")} className="sm:col-span-2">
        <Select id="serviceCategory" defaultValue={defaults.serviceCategory ?? ""} aria-invalid={!!errors.serviceCategory} {...register("serviceCategory")}>
          <option value="" disabled>Sélectionnez…</option>
          {SERVICE_CATEGORIES.map((c, i) => <option key={c} value={c}>{i + 1}. {CATEGORY_LABELS[c]}</option>)}
        </Select>
      </Field>

      {isBigIti && (
        <div className="rounded-md border border-gold/40 bg-gold-50 p-4 sm:col-span-2">
          <p className="mb-3 text-sm text-anthracite">
            Les solutions technologiques sont réalisées par <strong className="text-navy">BIG ITI</strong>, entité technologique du groupe LBF DISTRIBUTION. Votre demande lui sera transmise.{" "}
            <a href={BIG_ITI_URL} target="_blank" rel="noopener noreferrer" className="font-medium text-navy underline underline-offset-2">big-iti.com</a>
          </p>
          <Field id="bigItiSubcategory" label="Domaine BIG ITI" required error={err("bigItiSubcategory")}>
            <Select id="bigItiSubcategory" defaultValue={defaults.bigItiSubcategory ?? ""} aria-invalid={!!errors.bigItiSubcategory} {...register("bigItiSubcategory")}>
              <option value="">Sélectionnez…</option>
              {bigItiDomains.map((d) => <option key={d.key} value={d.key}>{d.formLabel}</option>)}
            </Select>
          </Field>
        </div>
      )}

      <div className={cn("grid gap-5 sm:col-span-2 sm:grid-cols-2", requestType !== "rendez_vous" && "hidden")}>
        <Field id="preferredDate" label="Date souhaitée" required error={err("preferredDate")} hint="Nous confirmerons le créneau avec vous.">
          <Input id="preferredDate" type="date" min={todayIso()} aria-invalid={!!errors.preferredDate} {...register("preferredDate")} />
        </Field>
        <Field id="preferredMode" label="Modalité" required error={err("preferredMode")}>
          <Select id="preferredMode" {...register("preferredMode")}>
            <option value="presentiel">À nos bureaux</option>
            <option value="visioconference">Visioconférence</option>
            <option value="telephone">Téléphone</option>
          </Select>
        </Field>
      </div>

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
          <span>J&apos;accepte que mes informations soient utilisées pour traiter ma demande et me recontacter{isBigIti ? ", y compris leur transmission à BIG ITI (groupe LBF DISTRIBUTION)" : ""}. Elles ne sont jamais cédées à des tiers extérieurs au groupe.</span>
        </label>
        {errors.consent && <p role="alert" className="mt-1.5 text-xs font-medium text-danger">{errors.consent.message}</p>}
      </div>

      <div className="sm:col-span-2">
        <Button type="submit" size="lg" loading={isSubmitting} className="w-full sm:w-auto">
          {requestType === "rendez_vous" ? "Demander ce rendez-vous" : requestType === "devis" ? "Demander mon devis" : "Envoyer ma demande"}
        </Button>
      </div>
    </form>
  );
}
