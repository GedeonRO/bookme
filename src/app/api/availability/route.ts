import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AvailabilityBatchSchema } from "@/lib/validators";

export async function GET() {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const availability = await prisma.availability.findMany({
    where: { userId: session.user.id },
    orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
  });

  return NextResponse.json(availability);
}

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = AvailabilityBatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 422 }
    );
  }

  // Replace entire schedule atomically
  await prisma.$transaction([
    prisma.availability.deleteMany({ where: { userId: session.user.id } }),
    prisma.availability.createMany({
      data: parsed.data.map((rule) => ({
        ...rule,
        userId: session.user.id,
      })),
    }),
  ]);

  return NextResponse.json({ ok: true });
}