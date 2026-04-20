import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { notifyReminder } from "@/server/services/notification.service";

// Sécurisé par CRON_SECRET — à définir dans .env et dans le cron appelant
export async function GET(req: NextRequest) {
  const secret = req.headers.get("x-cron-secret");
  if (secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const tomorrowStart = new Date(now);
  tomorrowStart.setDate(tomorrowStart.getDate() + 1);
  tomorrowStart.setHours(0, 0, 0, 0);

  const tomorrowEnd = new Date(tomorrowStart);
  tomorrowEnd.setHours(23, 59, 59, 999);

  const appointments = await prisma.appointment.findMany({
    where: {
      status: "CONFIRMED",
      reminderSentAt: null,
      startAt: { gte: tomorrowStart, lte: tomorrowEnd },
    },
    select: {
      id: true,
      clientName: true,
      clientPhone: true,
      startAt: true,
      endAt: true,
      service: { select: { name: true } },
      user: { select: { name: true, slug: true, phone: true } },
    },
  });

  let sent = 0;
  let failed = 0;

  for (const apt of appointments) {
    try {
      await notifyReminder(apt);
      await prisma.appointment.update({
        where: { id: apt.id },
        data: { reminderSentAt: new Date() },
      });
      sent++;
    } catch {
      failed++;
      console.error("[cron] reminder failed for appointment", apt.id);
    }
  }

  return NextResponse.json({ sent, failed, total: appointments.length });
}
