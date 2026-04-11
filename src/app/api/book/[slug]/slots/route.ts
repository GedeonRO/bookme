import { NextRequest, NextResponse } from "next/server";
import {
  getAvailableSlots,
  NotFoundError,
} from "@/server/services/booking.service";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const serviceId = req.nextUrl.searchParams.get("serviceId");
  const date = req.nextUrl.searchParams.get("date");

  if (!serviceId || !date) {
    return NextResponse.json(
      { error: "serviceId et date sont requis" },
      { status: 400 }
    );
  }

  // Basic date format validation YYYY-MM-DD
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "Format de date invalide" }, { status: 400 });
  }

  try {
    const slots = await getAvailableSlots(slug, serviceId, date);
    return NextResponse.json({ slots });
  } catch (err) {
    if (err instanceof NotFoundError) {
      return NextResponse.json({ error: "Introuvable" }, { status: 404 });
    }
    throw err;
  }
}
