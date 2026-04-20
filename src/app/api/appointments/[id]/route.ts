import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notifyCancellation } from "@/server/services/notification.service";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();
  const { status, motif } = body;

  if (status !== "CANCELLED") {
    return NextResponse.json({ error: "Invalid status" }, { status: 422 });
  }

  const appointment = await prisma.appointment.findUnique({
    where: { id },
    select: {
      userId: true,
      startAt: true,
      endAt: true,
      status: true,
      clientName: true,
      clientPhone: true,
      service: { select: { name: true } },
      user: { select: { name: true, slug: true, phone: true } },
    },
  });

  if (!appointment || appointment.userId !== session.user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (appointment.status === "CANCELLED") {
    return NextResponse.json({ error: "Already cancelled" }, { status: 409 });
  }

  if (new Date(appointment.startAt) < new Date()) {
    return NextResponse.json({ error: "Cannot cancel past appointment" }, { status: 409 });
  }

  const updated = await prisma.appointment.update({
    where: { id },
    data: {
      status: "CANCELLED",
      cancellationMotif: motif?.trim() || null,
    },
  });

  // Fire-and-forget
  notifyCancellation(
    {
      clientName: appointment.clientName,
      clientPhone: appointment.clientPhone,
      startAt: new Date(appointment.startAt),
      endAt: new Date(appointment.endAt),
      service: appointment.service,
      user: appointment.user,
    },
    motif
  ).catch((e) => console.error("[notify] cancellation:", e));

  return NextResponse.json(updated);
}
