import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { SlugUpdateSchema } from "@/lib/validators";

const ProfileSchema = z.object({
  name: z.string().min(2).max(60),
  phone: z.string().optional(),
  bio: z.string().max(300).optional(),
  category: z.string().max(50).optional(),
  slug: SlugUpdateSchema.shape.slug,
});

export async function GET() {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      name: true,
      slug: true,
      phone: true,
      bio: true,
      category: true,
      photoUrl: true,
    },
  });

  return NextResponse.json(user);
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = ProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  // Check slug uniqueness (excluding current user)
  const existing = await prisma.user.findFirst({
    where: { slug: parsed.data.slug, NOT: { id: session.user.id } },
  });
  if (existing) {
    return NextResponse.json(
      { error: { slug: ["Ce slug est déjà pris"] } },
      { status: 409 }
    );
  }

  const user = await prisma.user.update({
    where: { id: session.user.id },
    data: parsed.data,
    select: {
      name: true,
      slug: true,
      phone: true,
      bio: true,
      category: true,
    },
  });

  return NextResponse.json(user);
}