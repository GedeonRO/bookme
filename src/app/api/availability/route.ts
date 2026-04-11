import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { AvailabilityBatchSchema } from "@/lib/validators";
import {
  getAvailability,
  setAvailability,
} from "@/server/services/availability.service";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const availability = await getAvailability(session.user.id);
  return NextResponse.json(availability);
}

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = AvailabilityBatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 422 }
    );
  }

  await setAvailability(session.user.id, parsed.data);
  return NextResponse.json({ ok: true });
}
