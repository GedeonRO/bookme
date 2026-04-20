const GRAPH_URL = "https://graph.facebook.com/v19.0";

function normalizePhone(phone: string): string {
  return phone.replace(/[^\d]/g, "");
}

export async function sendWhatsApp(to: string, message: string): Promise<void> {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

  console.log("[WhatsApp] sendWhatsApp() appelé");
  console.log("[WhatsApp] token présent :", !!token, "| phoneNumberId :", phoneNumberId);

  if (!token || !phoneNumberId) {
    console.error("[WhatsApp] ❌ Credentials manquants — vérifie .env.local");
    return;
  }

  const normalized = normalizePhone(to);
  console.log("[WhatsApp] numéro brut :", to, "→ normalisé :", normalized);

  if (!normalized || normalized.length < 8) {
    console.error("[WhatsApp] ❌ Numéro invalide après normalisation:", normalized);
    return;
  }

  const url = `${GRAPH_URL}/${phoneNumberId}/messages`;
  const payload = {
    messaging_product: "whatsapp",
    to: normalized,
    type: "text",
    text: { body: message, preview_url: false },
  };

  console.log("[WhatsApp] → POST", url);
  console.log("[WhatsApp] payload :", JSON.stringify(payload));

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const responseText = await res.text();
  console.log("[WhatsApp] statut HTTP :", res.status);
  console.log("[WhatsApp] réponse Meta :", responseText);

  if (!res.ok) {
    console.error("[WhatsApp] ❌ Échec envoi — statut", res.status, "—", responseText);
  } else {
    console.log("[WhatsApp] ✅ Message envoyé avec succès");
  }
}
