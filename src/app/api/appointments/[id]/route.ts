import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppointmentStatus } from "@prisma/client";
import { notifyCancellation, notifyModification } from "@/server/services/notification.service";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();

  const appointment = await prisma.appointment.findUnique({
    where: { id },
    select: {
      userId: true,
      startAt: true,
      endAt: true,
      status: true,
      serviceId: true,
      clientName: true,
      clientPhone: true,
      service: { select: { name: true, durationMin: true } },
      user: { select: { name: true, slug: true, phone: true } },
    },
  });

  if (!appointment || appointment.userId !== session.user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (appointment.status === "CANCELLED") {
    return NextResponse.json({ error: "Already cancelled" }, { status: 409 });
  }

  // ── Annulation ────────────────────────────────────────────────────────────────
  if (body.status === "CANCELLED") {
    if (new Date(appointment.startAt) < new Date()) {
      return NextResponse.json({ error: "Cannot cancel past appointment" }, { status: 409 });
    }

    const updated = await prisma.appointment.update({
      where: { id },
      data: { status: "CANCELLED", cancellationMotif: body.motif?.trim() || null },
    });

    notifyCancellation(
      {
        clientName:  appointment.clientName,
        clientPhone: appointment.clientPhone,
        startAt:     new Date(appointment.startAt),
        endAt:       new Date(appointment.endAt),
        service:     appointment.service,
        user:        appointment.user,
      },
      body.motif
    ).catch((e) => console.error("[notify] cancellation:", e));

    return NextResponse.json(updated);
  }

  // ── Modification ──────────────────────────────────────────────────────────────
  if (body.startAt) {
    const newStart = new Date(body.startAt);

    if (newStart <= new Date()) {
      return NextResponse.json({ error: "Impossible de déplacer dans le passé" }, { status: 409 });
    }

    const newEnd = new Date(newStart.getTime() + appointment.service.durationMin * 60_000);

    // Vérification capacité (exclut ce RDV lui-même)
    const concurrent = await prisma.appointment.count({
      where: {
        id: { not: id },
        userId:    appointment.userId,
        serviceId: appointment.serviceId,
        status:    AppointmentStatus.CONFIRMED,
        startAt:   { lt: newEnd },
        endAt:     { gt: newStart },
      },
    });

    const service = await prisma.service.findUnique({
      where: { id: appointment.serviceId },
      select: { capacity: true },
    });

    if (concurrent >= (service?.capacity ?? 1)) {
      return NextResponse.json({ error: "Ce créneau n'est plus disponible" }, { status: 409 });
    }

    const updated = await prisma.appointment.update({
      where: { id },
      data: {
        startAt: newStart,
        endAt:   newEnd,
        notes:   body.notes !== undefined ? body.notes : undefined,
      },
    });

    notifyModification(
      {
        clientName:  appointment.clientName,
        clientPhone: appointment.clientPhone,
        startAt:     newStart,
        endAt:       newEnd,
        service:     appointment.service,
        user:        appointment.user,
      }
    ).catch((e) => console.error("[notify] modification:", e));

    return NextResponse.json(updated);
  }

  return NextResponse.json({ error: "Action invalide" }, { status: 422 });
}
