import { NextRequest, NextResponse } from "next/server";
import { BookingSchema } from "@/lib/validators";
import {
  createAppointment,
  NotFoundError,
  SlotUnavailableError,
} from "@/server/services/booking.service";
import { notifyNewAppointment } from "@/server/services/notification.service";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  const body = await req.json();
  const parsed = BookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  try {
    const appointment = await createAppointment(slug, parsed.data);

    // Fire-and-forget — ne bloque pas la réponse
    console.log("[Route] RDV créé, lancement notification...", appointment.id);
    console.log("[Route] user dans appointment:", JSON.stringify(appointment.user));
    notifyNewAppointment({
      ...appointment,
      startAt: new Date(appointment.startAt),
      endAt: new Date(appointment.endAt),
    }).catch((e) => console.error("[notify] confirmation:", e));

    return NextResponse.json({ appointment }, { status: 201 });
  } catch (err) {
    if (err instanceof NotFoundError) {
      return NextResponse.json({ error: "Profil introuvable" }, { status: 404 });
    }
    if (err instanceof SlotUnavailableError) {
      return NextResponse.json(
        { error: "Ce créneau n'est plus disponible, choisissez-en un autre." },
        { status: 409 }
      );
    }
    throw err;
  }
}
