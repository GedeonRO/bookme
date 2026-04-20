import { prisma } from "@/lib/prisma";
import { AppointmentStatus } from "@prisma/client";
import type { BookingInput } from "@/lib/validators";

// ─── Errors ──────────────────────────────────────────────────────────────────

export class NotFoundError extends Error {
  constructor() {
    super("Not found");
  }
}

export class SlotUnavailableError extends Error {
  constructor() {
    super("Slot unavailable");
  }
}

// ─── Public profile ───────────────────────────────────────────────────────────

export async function getPublicProfile(slug: string) {
  const user = await prisma.user.findUnique({
    where: { slug },
    select: {
      id: true,
      name: true,
      bio: true,
      category: true,
      photoUrl: true,
      slug: true,
      services: {
        where: { isActive: true },
        select: {
          id: true,
          name: true,
          durationMin: true,
          price: true,
          capacity: true,
        },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!user) throw new NotFoundError();
  return user;
}

// ─── Available slots ──────────────────────────────────────────────────────────

export async function getAvailableSlots(
  slug: string,
  serviceId: string,
  dateStr: string // YYYY-MM-DD
): Promise<string[]> {
  const user = await prisma.user.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (!user) throw new NotFoundError();

  const service = await prisma.service.findFirst({
    where: { id: serviceId, userId: user.id, isActive: true },
    select: { durationMin: true, capacity: true },
  });
  if (!service) throw new NotFoundError();

  // Use noon to avoid DST / timezone boundary issues when computing day of week
  const dayOfWeek = new Date(`${dateStr}T12:00:00Z`).getDay();

  const availability = await prisma.availability.findMany({
    where: { userId: user.id, dayOfWeek },
  });
  if (availability.length === 0) return [];

  const dayStart = new Date(`${dateStr}T00:00:00Z`);
  const dayEnd = new Date(`${dateStr}T23:59:59Z`);

  const [appointments, blockedSlots] = await Promise.all([
    prisma.appointment.findMany({
      where: {
        userId: user.id,
        serviceId,
        status: AppointmentStatus.CONFIRMED,
        startAt: { gte: dayStart, lte: dayEnd },
      },
      select: { startAt: true, endAt: true },
    }),
    prisma.blockedSlot.findMany({
      where: {
        userId: user.id,
        startAt: { lte: dayEnd },
        endAt: { gte: dayStart },
      },
      select: { startAt: true, endAt: true },
    }),
  ]);

  const now = new Date();
  const available: string[] = [];

  for (const window of availability) {
    const slots = generateTimeSlots(
      window.startTime,
      window.endTime,
      service.durationMin
    );

    for (const slot of slots) {
      const slotStart = new Date(`${dateStr}T${slot}:00Z`);
      const slotEnd = new Date(
        slotStart.getTime() + service.durationMin * 60_000
      );

      // Discard past slots
      if (slotStart <= now) continue;

      // Discard if overlaps a blocked slot
      const blocked = blockedSlots.some(
        (b) => b.startAt < slotEnd && b.endAt > slotStart
      );
      if (blocked) continue;

      // Discard if at capacity
      const count = appointments.filter(
        (a) => a.startAt < slotEnd && a.endAt > slotStart
      ).length;
      if (count >= service.capacity) continue;

      available.push(slot);
    }
  }

  return available;
}

/** Generates HH:MM slots within [startTime, endTime) with given step. */
function generateTimeSlots(
  startTime: string,
  endTime: string,
  durationMin: number
): string[] {
  const [sh, sm] = startTime.split(":").map(Number);
  const [eh, em] = endTime.split(":").map(Number);

  let cur = sh * 60 + sm;
  const end = eh * 60 + em;
  const slots: string[] = [];

  while (cur + durationMin <= end) {
    const h = String(Math.floor(cur / 60)).padStart(2, "0");
    const m = String(cur % 60).padStart(2, "0");
    slots.push(`${h}:${m}`);
    cur += durationMin;
  }

  return slots;
}

// ─── Create appointment ───────────────────────────────────────────────────────

export async function createAppointment(slug: string, data: BookingInput) {
  const user = await prisma.user.findUnique({
    where: { slug },
    select: { id: true, rejectionWindowMin: true },
  });
  if (!user) throw new NotFoundError();

  const service = await prisma.service.findFirst({
    where: { id: data.serviceId, userId: user.id, isActive: true },
    select: { durationMin: true, capacity: true },
  });
  if (!service) throw new NotFoundError();

  const startAt = new Date(data.startAt);
  const endAt = new Date(startAt.getTime() + service.durationMin * 60_000);
  const cancelDeadline = new Date(
    startAt.getTime() - user.rejectionWindowMin * 60_000
  );

  // Re-check capacity (guard against race conditions)
  const concurrent = await prisma.appointment.count({
    where: {
      userId: user.id,
      serviceId: data.serviceId,
      status: AppointmentStatus.CONFIRMED,
      startAt: { lt: endAt },
      endAt: { gt: startAt },
    },
  });
  if (concurrent >= service.capacity) throw new SlotUnavailableError();

  return prisma.appointment.create({
    data: {
      userId: user.id,
      serviceId: data.serviceId,
      clientName: data.clientName,
      clientPhone: data.clientPhone,
      startAt,
      endAt,
      status: AppointmentStatus.CONFIRMED,
      notes: data.notes,
      cancelDeadline,
    },
    select: {
      id: true,
      clientName: true,
      clientPhone: true,
      startAt: true,
      endAt: true,
      notes: true,
      service: { select: { name: true, durationMin: true, price: true } },
      user: { select: { name: true, slug: true, phone: true } },
    },
  });
}

// ─── Get appointment (for confirmation page) ──────────────────────────────────

export async function getAppointmentById(id: string) {
  return prisma.appointment.findUnique({
    where: { id },
    select: {
      id: true,
      clientName: true,
      startAt: true,
      endAt: true,
      notes: true,
      status: true,
      service: { select: { name: true, durationMin: true, price: true } },
      user: { select: { name: true, slug: true, phone: true } },
    },
  });
}
