import { notFound } from "next/navigation";
import Link from "next/link";
import { getAppointmentById } from "@/server/services/booking.service";
import { CheckCircle2, Calendar, Clock, User, MessageCircle, CalendarCheck, ArrowLeft, CalendarPlus } from "lucide-react";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ id?: string }>;
};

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

export default async function ConfirmationPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { id } = await searchParams;

  if (!id) notFound();

  const appointment = await getAppointmentById(id);
  if (!appointment || appointment.user.slug !== slug) notFound();

  const startAt = new Date(appointment.startAt);
  const endAt = new Date(appointment.endAt);

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Navbar minimal */}
      <div className="bg-white border-b border-gray-100 px-4 h-12 flex items-center justify-center">
        <Link href="/" className="flex items-center gap-1.5">
          <div className="size-5 rounded-md bg-indigo-600 flex items-center justify-center">
            <CalendarCheck className="size-3 text-white" />
          </div>
          <span className="text-sm font-bold text-gray-900">BookMe</span>
        </Link>
      </div>

      <div className="max-w-md mx-auto px-4 py-12">
        {/* Success header */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="size-16 rounded-2xl bg-green-100 flex items-center justify-center mb-4">
            <CheckCircle2 className="size-8 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Rendez-vous confirmé !</h1>
          <p className="text-gray-500 mt-1 text-sm">
            Voici le récapitulatif de votre réservation.
          </p>
        </div>

        {/* Recap card */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="divide-y divide-gray-100">
            <div className="flex items-start gap-3.5 px-5 py-4">
              <div className="size-8 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0 mt-0.5">
                <User className="size-4 text-indigo-600" />
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">Prestataire</p>
                <p className="font-semibold text-gray-900 mt-0.5">{appointment.user.name}</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 px-5 py-4">
              <div className="size-8 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0 mt-0.5">
                <Calendar className="size-4 text-indigo-600" />
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">Service</p>
                <p className="font-semibold text-gray-900 mt-0.5">{appointment.service.name}</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 px-5 py-4">
              <div className="size-8 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0 mt-0.5">
                <Clock className="size-4 text-indigo-600" />
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">Date et heure</p>
                <p className="font-semibold text-gray-900 capitalize mt-0.5">
                  {formatDate(startAt)}
                </p>
                <p className="text-sm text-gray-500">
                  {formatTime(startAt)} – {formatTime(endAt)}
                </p>
              </div>
            </div>

            {appointment.notes && (
              <div className="px-5 py-4">
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">Notes</p>
                <p className="text-sm text-gray-600">{appointment.notes}</p>
              </div>
            )}

            {appointment.user.phone && (
              <div className="px-5 py-4 bg-gray-50">
                <p className="text-xs text-gray-400 mb-2">Des questions ? Contactez directement :</p>
                <a
                  href={`https://wa.me/${appointment.user.phone.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-green-600 hover:text-green-700 font-semibold transition-colors"
                >
                  <MessageCircle className="size-4" />
                  WhatsApp {appointment.user.name}
                </a>
              </div>
            )}
          </div>
        </div>

        <a
          href={`/api/appointments/${appointment.id}/ics`}
          download="rdv-bookme.ics"
          className="mt-5 w-full h-11 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-sm transition-colors"
        >
          <CalendarPlus className="size-4" />
          Ajouter à mon calendrier
        </a>

        <Link
          href={`/${slug}`}
          className="mt-3 w-full h-11 flex items-center justify-center gap-2 bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 font-semibold rounded-xl text-sm transition-colors"
        >
          <ArrowLeft className="size-4" />
          Prendre un autre rendez-vous
        </Link>

        <p className="text-center text-xs text-gray-400 mt-8">
          Propulsé par{" "}
          <Link href="/" className="font-semibold text-gray-600 hover:text-indigo-600 transition-colors">
            BookMe
          </Link>
        </p>
      </div>
    </main>
  );
}
