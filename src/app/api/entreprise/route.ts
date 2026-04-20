import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const EntrepriseSchema = z.object({
  logoUrl:     z.string().url().optional().or(z.literal("")),
  coverUrl:    z.string().url().optional().or(z.literal("")),
  brandColor:  z.string().regex(/^#[0-9a-fA-F]{6}$/).optional().or(z.literal("")),
  galleryUrls: z.array(z.string().url()).max(6).optional(),
});

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { plan: true, logoUrl: true, coverUrl: true, brandColor: true, galleryUrls: true },
  });

  return NextResponse.json(user);
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = EntrepriseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 422 });
  }

  const { logoUrl, coverUrl, brandColor, galleryUrls } = parsed.data;

  const updated = await prisma.user.update({
    where: { id: session.user.id },
    data: {
      logoUrl:     logoUrl     || null,
      coverUrl:    coverUrl    || null,
      brandColor:  brandColor  || null,
      galleryUrls: galleryUrls ?? [],
    },
    select: { plan: true, logoUrl: true, coverUrl: true, brandColor: true, galleryUrls: true },
  });

  return NextResponse.json(updated);
}
