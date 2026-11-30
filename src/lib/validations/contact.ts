import { z } from "zod";
import { phoneSchema } from "./auth";

export const SERVICE_OPTIONS = [
  "Droit des affaires & des sociétés",
  "Création et formalités d'entreprise",
  "Contrats & négociations",
  "Droit du travail & social",
  "Recouvrement de créances",
  "Droit de la famille",
  "Droit immobilier & foncier",
  "Assistance contentieuse",
  "Autre demande",
] as const;

export const contactSchema = z.object({
  fullName: z.string().trim().min(2, "Nom complet requis").max(120),
  email: z.string().trim().toLowerCase().email("Adresse e-mail invalide").max(254),
  phone: phoneSchema.optional().or(z.literal("")),
  clientType: z.enum(["particulier", "entreprise"]),
  companyName: z.string().trim().max(160).optional().or(z.literal("")),
  serviceInterest: z.enum(SERVICE_OPTIONS, { message: "Sélectionnez un domaine" }),
  message: z.string().trim().min(10, "Votre message doit contenir au moins 10 caractères").max(5000),
  consent: z.boolean().refine((v) => v, "Votre accord est nécessaire pour traiter la demande"),
  /** Champ piège anti-robots : doit rester vide. */
  website: z.string().max(200).optional().or(z.literal("")),
});
export type ContactInput = z.infer<typeof contactSchema>;
