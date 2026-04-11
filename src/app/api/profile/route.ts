import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  ProfileUpdateSchema,
  getProfile,
  updateProfile,
  ConflictError,
} from "@/server/services/user.service";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await getProfile(session.user.id);
  return NextResponse.json(user);
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = ProfileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  try {
    const user = await updateProfile(session.user.id, parsed.data);
    return NextResponse.json(user);
  } catch (err) {
    if (err instanceof ConflictError) {
      return NextResponse.json({ error: err.fields }, { status: 409 });
    }
    throw err;
  }
}
