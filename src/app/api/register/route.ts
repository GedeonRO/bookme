import { NextRequest, NextResponse } from "next/server";
import { RegisterSchema } from "@/lib/validators";
import { registerUser, ConflictError } from "@/server/services/user.service";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 422 }
      );
    }

    const user = await registerUser(parsed.data);
    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    if (err instanceof ConflictError) {
      return NextResponse.json({ error: err.fields }, { status: 409 });
    }
    console.error("[register]", err);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
