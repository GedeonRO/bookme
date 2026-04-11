import { NextRequest, NextResponse } from "next/server";
import { BookingSchema } from "@/lib/validators";
import {
  createAppointment,
  NotFoundError,
  SlotUnavailableError,
} from "@/server/services/booking.service";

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
