import { z } from "zod";
import { phoneSchema } from "./auth";
import { SERVICE_CATEGORIES } from "@/content/services";
import { BIG_ITI_SUBCATEGORIES } from "@/content/big-iti";

export const REQUEST_TYPES = [
  { value: "information", label: "Une information" },
  { value: "devis", label: "Un devis" },
  { value: "accompagnement", label: "Un accompagnement" },
  { value: "rendez_vous", label: "Un rendez-vous" },
] as const;
export type RequestTypeValue = (typeof REQUEST_TYPES)[number]["value"];

export const contactSchema = z
  .object({
    requestType: z.enum(["information", "devis", "accompagnement", "rendez_vous"]),
    fullName: z.string().trim().min(2, "Nom complet requis").max(120),
    email: z.string().trim().toLowerCase().email("Adresse e-mail invalide").max(254),
    phone: phoneSchema.optional().or(z.literal("")),
    clientType: z.enum(["particulier", "entreprise"]),
    companyName: z.string().trim().max(160).optional().or(z.literal("")),
    serviceCategory: z.enum(SERVICE_CATEGORIES, { message: "Sélectionnez une catégorie" }),
    bigItiSubcategory: z.enum(BIG_ITI_SUBCATEGORIES).optional().or(z.literal("")),
    preferredDate: z.string().optional().or(z.literal("")),
    preferredMode: z.enum(["presentiel", "visioconference", "telephone"]).optional(),
    message: z.string().trim().min(10, "Votre message doit contenir au moins 10 caractères").max(5000),
    consent: z.boolean().refine((v) => v, "Votre accord est nécessaire pour traiter la demande"),
    /** Champ piège anti-robots : doit rester vide. */
    website: z.string().max(200).optional().or(z.literal("")),
  })
  .superRefine((d, ctx) => {
    if (d.serviceCategory === "solutions_digitales" && !d.bigItiSubcategory) {
      ctx.addIssue({ code: "custom", path: ["bigItiSubcategory"], message: "Choisissez le domaine BIG ITI concerné" });
    }
    if (d.requestType !== "rendez_vous") return;
    if (!d.preferredDate) {
      ctx.addIssue({ code: "custom", path: ["preferredDate"], message: "Indiquez une date souhaitée" });
      return;
    }
    const day = new Date(`${d.preferredDate}T00:00:00Z`);
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    if (Number.isNaN(day.getTime()) || day < today) {
      ctx.addIssue({ code: "custom", path: ["preferredDate"], message: "Choisissez une date à venir" });
    }
    if (!d.preferredMode) ctx.addIssue({ code: "custom", path: ["preferredMode"], message: "Choisissez une modalité" });
  });
export type ContactInput = z.infer<typeof contactSchema>;
