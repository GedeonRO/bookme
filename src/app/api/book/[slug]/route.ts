import { NextResponse } from "next/server";
import {
  getPublicProfile,
  NotFoundError,
} from "@/server/services/booking.service";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  try {
    const profile = await getPublicProfile(slug);
    return NextResponse.json(profile);
  } catch (err) {
    if (err instanceof NotFoundError) {
      return NextResponse.json({ error: "Profil introuvable" }, { status: 404 });
    }
    throw err;
  }
}
