import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function icsDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const apt = await prisma.appointment.findUnique({
    where: { id },
    select: {
      startAt: true,
      endAt: true,
      clientName: true,
      service: { select: { name: true } },
      user: { select: { name: true, slug: true } },
    },
  });

  if (!apt) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const baseUrl = process.env.AUTH_URL ?? process.env.NEXTAUTH_URL ?? "";

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//BookMe//BookMe//FR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `DTSTART:${icsDate(new Date(apt.startAt))}`,
    `DTEND:${icsDate(new Date(apt.endAt))}`,
    `SUMMARY:${apt.service.name} chez ${apt.user.name}`,
    `DESCRIPTION:Réservé via BookMe\\nModifier ou annuler : ${baseUrl}/${apt.user.slug}`,
    `URL:${baseUrl}/${apt.user.slug}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  return new NextResponse(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="rdv-bookme.ics"`,
    },
  });
}
