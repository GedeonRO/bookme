import { Vonage } from "@vonage/server-sdk";
import { WhatsAppText } from "@vonage/messages";

const vonage = new Vonage(
  {
    apiKey: process.env.VONAGE_API_KEY!,
    apiSecret: process.env.VONAGE_API_SECRET!,
  },
  process.env.VONAGE_SANDBOX === "true"
    ? { apiHost: "https://messages-sandbox.nexmo.com" }
    : {}
);

function normalizePhone(phone: string): string {
  // Retire tout sauf les chiffres
  return phone.replace(/[^\d]/g, "");
}

export async function sendWhatsApp(to: string, message: string): Promise<void> {
  const from = process.env.VONAGE_WHATSAPP_NUMBER;

  if (!process.env.VONAGE_API_KEY || !process.env.VONAGE_API_SECRET || !from) {
    console.error("[WhatsApp] ❌ Credentials Vonage manquants — vérifie .env");
    return;
  }

  const normalized = normalizePhone(to);
  if (!normalized || normalized.length < 8) {
    console.error("[WhatsApp] ❌ Numéro invalide :", to);
    return;
  }

  console.log("[WhatsApp] → Envoi à", normalized, "depuis", from);

  try {
    const resp = await vonage.messages.send(
      new WhatsAppText({
        to: normalized,
        from,
        text: message,
      })
    );
    console.log("[WhatsApp] ✅ message_uuid:", resp.messageUUID);
  } catch (err: unknown) {
    // Lire le body de la réponse Vonage pour avoir le message d'erreur précis
    const anyErr = err as Record<string, unknown>;
    if (anyErr?.response && typeof (anyErr.response as Response).json === "function") {
      try {
        const body = await (anyErr.response as Response).json();
        console.error("[WhatsApp] ❌ Vonage error body:", JSON.stringify(body));
      } catch {
        console.error("[WhatsApp] ❌ Vonage error (impossible de lire le body):", err);
      }
    } else {
      console.error("[WhatsApp] ❌ Erreur:", err);
    }
    throw err;
  }
}
