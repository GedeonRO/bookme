import { NextRequest, NextResponse } from "next/server";

// Vérification du webhook par Meta lors de la configuration
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    return new NextResponse(challenge, { status: 200 });
  }

  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}

// Réception des événements (statuts de livraison, messages entrants)
export async function POST(req: NextRequest) {
  // Pour l'instant on accuse juste réception — Meta exige un 200 rapide
  const body = await req.json().catch(() => null);
  console.log("[WhatsApp webhook]", JSON.stringify(body));
  return NextResponse.json({ ok: true });
}
