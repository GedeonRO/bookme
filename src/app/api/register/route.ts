import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { RegisterSchema } from "@/lib/validators";
import { generateSlug } from "@/lib/slugify";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 422 }
      );
    }

    const { name, email, password } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: { email: ["Email déjà utilisé"] } },
        { status: 409 }
      );
    }

    const hashed = await bcrypt.hash(password, 12);

    let slug = generateSlug(name);
    const slugExists = await prisma.user.findUnique({ where: { slug } });
    if (slugExists) {
      slug = generateSlug(name);
    }

    const user = await prisma.user.create({
      data: { name, email, password: hashed, slug },
      select: { id: true, email: true, name: true, slug: true },
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    console.error("[register]", err);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}