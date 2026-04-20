import { sendWhatsApp } from "@/lib/whatsapp";

function formatDate(date: Date): string {
  return date.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}

export type NotificationAppointment = {
  clientName: string;
  clientPhone: string;
  startAt: Date;
  endAt: Date;
  service: { name: string };
  user: { name: string; slug: string; phone?: string | null };
};

export async function notifyNewAppointment(apt: NotificationAppointment): Promise<void> {
  console.log("[Notification] notifyNewAppointment() appelé pour", apt.clientName, apt.clientPhone);
  const date = formatDate(apt.startAt);
  const start = formatTime(apt.startAt);
  const end = formatTime(apt.endAt);
  const baseUrl = process.env.AUTH_URL ?? process.env.NEXTAUTH_URL ?? "";
  console.log("[Notification] baseUrl:", baseUrl, "| phone entrepreneur:", apt.user.phone);

  const clientMsg = [
    `Bonjour ${apt.clientName} 👋`,
    ``,
    `Votre rendez-vous chez *${apt.user.name}* est confirmé ✅`,
    ``,
    `📅 ${date}`,
    `⏰ ${start} – ${end}`,
    `💼 ${apt.service.name}`,
    ``,
    `À bientôt !`,
    `_Propulsé par BookMe_`,
  ].join("\n");

  const proMsg = [
    `📅 Nouveau rendez-vous !`,
    ``,
    `👤 ${apt.clientName}`,
    `📞 ${apt.clientPhone}`,
    `💼 ${apt.service.name}`,
    `🕐 ${date} à ${start}`,
    ``,
    `Gérez vos RDV : ${baseUrl}/dashboard`,
  ].join("\n");

  console.log("[Notification] Envoi au client:", apt.clientPhone);
  const tasks: Promise<void>[] = [sendWhatsApp(apt.clientPhone, clientMsg)];
  if (apt.user.phone) {
    console.log("[Notification] Envoi à l'entrepreneur:", apt.user.phone);
    tasks.push(sendWhatsApp(apt.user.phone, proMsg));
  } else {
    console.warn("[Notification] ⚠️ Entrepreneur sans numéro de téléphone — notif pro ignorée");
  }

  const results = await Promise.allSettled(tasks);
  results.forEach((r, i) => {
    if (r.status === "rejected") console.error("[Notification] tâche", i, "rejetée:", r.reason);
  });
  console.log("[Notification] notifyNewAppointment() terminé");
}

export async function notifyCancellation(
  apt: NotificationAppointment,
  motif?: string | null
): Promise<void> {
  const date = formatDate(apt.startAt);
  const start = formatTime(apt.startAt);
  const baseUrl = process.env.AUTH_URL ?? process.env.NEXTAUTH_URL ?? "";

  const lines = [
    `Bonjour ${apt.clientName},`,
    ``,
    `Votre rendez-vous du *${date} à ${start}* chez *${apt.user.name}* a été annulé.`,
  ];

  if (motif?.trim()) {
    lines.push(``, `📝 Motif : ${motif.trim()}`);
  }

  lines.push(
    ``,
    `Vous pouvez reprendre rendez-vous à tout moment :`,
    `${baseUrl}/${apt.user.slug}`,
    ``,
    `_BookMe_`
  );

  await sendWhatsApp(apt.clientPhone, lines.join("\n"));
}

export async function notifyModification(apt: NotificationAppointment): Promise<void> {
  const date = formatDate(apt.startAt);
  const start = formatTime(apt.startAt);
  const end = formatTime(apt.endAt);
  const baseUrl = process.env.AUTH_URL ?? process.env.NEXTAUTH_URL ?? "";

  const msg = [
    `Bonjour ${apt.clientName} 👋`,
    ``,
    `Votre rendez-vous chez *${apt.user.name}* a été modifié ✏️`,
    ``,
    `📅 Nouvelle date : ${date}`,
    `⏰ ${start} – ${end}`,
    `💼 ${apt.service.name}`,
    ``,
    `Modifier ou annuler : ${baseUrl}/${apt.user.slug}`,
    `_BookMe_`,
  ].join("\n");

  await sendWhatsApp(apt.clientPhone, msg);
}

export async function notifyReminder(apt: NotificationAppointment): Promise<void> {
  const start = formatTime(apt.startAt);
  const end = formatTime(apt.endAt);

  const msg = [
    `Bonjour ${apt.clientName} 👋`,
    ``,
    `Rappel : vous avez rendez-vous *demain* chez *${apt.user.name}* 📅`,
    ``,
    `⏰ ${start} – ${end}`,
    `💼 ${apt.service.name}`,
    ``,
    `_BookMe_`,
  ].join("\n");

  await sendWhatsApp(apt.clientPhone, msg);
}
