import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BlockedSlotSchema } from "@/lib/validators";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const slots = await prisma.blockedSlot.findMany({
    where: { userId: session.user.id },
    orderBy: { startAt: "asc" },
  });

  return NextResponse.json(slots);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = BlockedSlotSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 422 });
  }

  const slot = await prisma.blockedSlot.create({
    data: {
      userId:  session.user.id,
      startAt: new Date(parsed.data.startAt),
      endAt:   new Date(parsed.data.endAt),
      reason:  parsed.data.reason || null,
    },
  });

  return NextResponse.json(slot, { status: 201 });
}
