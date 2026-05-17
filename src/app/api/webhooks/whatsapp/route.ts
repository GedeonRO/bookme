import { NextRequest, NextResponse } from "next/server";

type VonageDeliveryReceipt = {
  message_uuid: string;
  to: string;
  from: string;
  timestamp: string;
  status: "submitted" | "delivered" | "read" | "rejected" | "undeliverable";
  channel: string;
  error?: { code: number; reason: string };
};

// Réception des delivery receipts Vonage
export async function POST(req: NextRequest) {
  const body: VonageDeliveryReceipt = await req.json().catch(() => null);

  if (!body) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const { message_uuid, to, status, error } = body;

  if (status === "delivered" || status === "read") {
    console.log(`[WhatsApp] ✅ ${status} — uuid:${message_uuid} to:${to}`);
  } else if (status === "rejected" || status === "undeliverable") {
    console.error(
      `[WhatsApp] ❌ ${status} — uuid:${message_uuid} to:${to}`,
      error ?? ""
    );
  } else {
    console.log(`[WhatsApp] ℹ️ ${status} — uuid:${message_uuid} to:${to}`);
  }

  // Vonage exige un 200 rapide
  return NextResponse.json({ ok: true });
}
