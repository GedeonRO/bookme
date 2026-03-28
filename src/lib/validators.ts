import { z } from "zod";

const timeString = z
  .string()
  .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Format invalide — utilisez HH:MM");

const phoneNumber = z
  .string()
  .min(8, "Numéro trop court")
  .max(20, "Numéro trop long")
  .regex(/^\+?[\d\s\-()]+$/, "Numéro invalide");

export const RegisterSchema = z.object({
  name: z.string().min(2, "Nom requis").max(60),
  email: z.string().email("Email invalide"),
  password: z
    .string()
    .min(8, "Minimum 8 caractères")
    .max(72, "Maximum 72 caractères"),
});

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const ServiceSchema = z.object({
  name: z.string().min(1).max(80),
  durationMin: z.number().int().min(5).max(480),
  price: z.number().min(0).optional(),
  capacity: z.number().int().min(1).max(50).default(1),
});

export const AvailabilityRuleSchema = z
  .object({
    dayOfWeek: z.number().int().min(0).max(6),
    startTime: timeString,
    endTime: timeString,
  })
  .refine((d) => d.startTime < d.endTime, {
    message: "L'heure de fin doit être après l'heure de début",
    path: ["endTime"],
  });

export const AvailabilityBatchSchema = z.array(AvailabilityRuleSchema);

export const BookingSchema = z.object({
  serviceId: z.string().cuid(),
  clientName: z.string().min(2).max(80),
  clientPhone: phoneNumber,
  startAt: z
    .string()
    .datetime()
    .refine((d) => new Date(d) > new Date(), {
      message: "Impossible de réserver dans le passé",
    }),
  notes: z.string().max(500).optional(),
});

export const BlockedSlotSchema = z
  .object({
    startAt: z.string().datetime(),
    endAt: z.string().datetime(),
    reason: z.string().max(200).optional(),
  })
  .refine((d) => new Date(d.startAt) < new Date(d.endAt), {
    message: "La fin doit être après le début",
    path: ["endAt"],
  });

export const SlugUpdateSchema = z.object({
  slug: z
    .string()
    .min(3)
    .max(50)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug invalide (lettres, chiffres, tirets)"
    ),
});

export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type ServiceInput = z.infer<typeof ServiceSchema>;
export type AvailabilityRuleInput = z.infer<typeof AvailabilityRuleSchema>;
export type BookingInput = z.infer<typeof BookingSchema>;