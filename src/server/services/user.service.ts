import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { generateSlug } from "@/lib/slugify";
import { z } from "zod";
import { RegisterSchema, SlugUpdateSchema } from "@/lib/validators";
import type { RegisterInput } from "@/lib/validators";

// ─── Schemas ────────────────────────────────────────────────────────────────

export const ProfileUpdateSchema = z.object({
  name: z.string().min(2).max(60),
  phone: z.string().optional(),
  bio: z.string().max(300).optional(),
  category: z.string().max(50).optional(),
  slug: SlugUpdateSchema.shape.slug,
  photoUrl: z.string().url().optional().or(z.literal("")),
});

export type ProfileUpdateInput = z.infer<typeof ProfileUpdateSchema>;

// ─── Errors ──────────────────────────────────────────────────────────────────

export class ConflictError extends Error {
  constructor(public fields: Record<string, string[]>) {
    super("Conflict");
  }
}

// ─── Service functions ───────────────────────────────────────────────────────

export async function registerUser(data: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) throw new ConflictError({ email: ["Email déjà utilisé"] });

  const hashed = await bcrypt.hash(data.password, 12);

  let slug = generateSlug(data.name);
  const slugExists = await prisma.user.findUnique({ where: { slug } });
  if (slugExists) slug = generateSlug(data.name);

  return prisma.user.create({
    data: { name: data.name, email: data.email, password: hashed, slug },
    select: { id: true, email: true, name: true, slug: true },
  });
}

export async function getProfile(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      name: true,
      slug: true,
      phone: true,
      bio: true,
      category: true,
      photoUrl: true,
    },
  });
}

export async function updateProfile(userId: string, data: ProfileUpdateInput) {
  const existing = await prisma.user.findFirst({
    where: { slug: data.slug, NOT: { id: userId } },
  });
  if (existing) throw new ConflictError({ slug: ["Ce slug est déjà pris"] });

  return prisma.user.update({
    where: { id: userId },
    data,
    select: { name: true, slug: true, phone: true, bio: true, category: true, photoUrl: true },
  });
}
