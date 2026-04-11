import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { ServiceSchema } from "@/lib/validators";
import { listServices, createService } from "@/server/services/service.service";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const services = await listServices(session.user.id);
  return NextResponse.json(services);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = ServiceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  const service = await createService(session.user.id, parsed.data);
  return NextResponse.json(service, { status: 201 });
}
