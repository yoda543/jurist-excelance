import { z } from "zod";
import { phoneSchema } from "./auth";

export const profileSchema = z.object({
  firstName: z.string().trim().min(1, "Prénom requis").max(80),
  lastName: z.string().trim().min(1, "Nom requis").max(80),
  phone: phoneSchema.optional().or(z.literal("")),
  address: z.string().trim().max(250).optional().or(z.literal("")),
  city: z.string().trim().max(80).optional().or(z.literal("")),
});
export type ProfileInput = z.infer<typeof profileSchema>;

export const appointmentRequestSchema = z.object({
  subject: z.string().trim().min(3, "Objet requis").max(200),
  mode: z.enum(["presentiel", "visioconference", "telephone"]),
  scheduledAt: z
    .string()
    .min(1, "Date et heure requises")
    .refine((v) => !Number.isNaN(Date.parse(v)), "Date invalide"),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
});
export type AppointmentRequestInput = z.infer<typeof appointmentRequestSchema>;
