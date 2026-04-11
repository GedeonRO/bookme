"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Loader2,
  User,
  Phone,
  CalendarDays,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type Service = {
  id: string;
  name: string;
  durationMin: number;
  price: number | null;
  capacity: number;
};

type Profile = {
  slug: string;
  name: string;
  bio: string | null;
  category: string | null;
  photoUrl: string | null;
  services: Service[];
};

type Step = "service" | "datetime" | "form";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDuration(min: number) {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m > 0 ? `${h}h${String(m).padStart(2, "0")}` : `${h}h`;
}

function formatPrice(price: number | null) {
  if (!price) return "Gratuit";
  return `${price.toLocaleString("fr-FR")} FCFA`;
}

function toDateStr(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function formatFullDate(dateStr: string) {
  const d = new Date(`${dateStr}T12:00:00Z`);
  return d.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function getCalendarDays(year: number, month: number): (number | null)[] {
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset = (firstDay.getDay() + 6) % 7; // Monday = 0
  const days: (number | null)[] = [];
  for (let i = 0; i < startOffset; i++) days.push(null);
  for (let d = 1; d <= daysInMonth; d++) days.push(d);
  return days;
}

const MONTH_NAMES = [
  "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
];
const DAY_NAMES = ["L", "M", "M", "J", "V", "S", "D"];

// ─── Mini calendar ────────────────────────────────────────────────────────────

function BookingCalendar({
  selectedDate,
  onSelectDate,
}: {
  selectedDate: string;
  onSelectDate: (date: string) => void;
}) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const days = getCalendarDays(viewYear, viewMonth);

  const todayStr = toDateStr(today.getFullYear(), today.getMonth(), today.getDate());
  const maxDate = new Date(today);
  maxDate.setMonth(maxDate.getMonth() + 3);

  function prevMonth() {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11); }
    else setViewMonth(m => m - 1);
  }

  function nextMonth() {
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0); }
    else setViewMonth(m => m + 1);
  }

  const canGoPrev = !(viewYear === today.getFullYear() && viewMonth === today.getMonth());

  return (
    <div className="select-none">
      {/* Month nav */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={prevMonth}
          disabled={!canGoPrev}
          className="size-8 flex items-center justify-center rounded-xl text-gray-400 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft className="size-4" />
        </button>
        <p className="text-sm font-semibold text-gray-900">
          {MONTH_NAMES[viewMonth]} {viewYear}
        </p>
        <button
          onClick={nextMonth}
          className="size-8 flex items-center justify-center rounded-xl text-gray-400 hover:bg-gray-100 transition-colors"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 mb-1">
        {DAY_NAMES.map((d, i) => (
          <div key={i} className="text-center text-xs font-medium text-gray-400 py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Day cells */}
      <div className="grid grid-cols-7 gap-y-1">
        {days.map((day, i) => {
          if (!day) return <div key={i} />;

          const dateStr = toDateStr(viewYear, viewMonth, day);
          const isPast = dateStr < todayStr;
          const isFutureTooFar = new Date(`${dateStr}T12:00:00`) > maxDate;
          const isDisabled = isPast || isFutureTooFar;
          const isSelected = dateStr === selectedDate;
          const isToday = dateStr === todayStr;

          return (
            <button
              key={i}
              disabled={isDisabled}
              onClick={() => onSelectDate(dateStr)}
              className={cn(
                "mx-auto size-9 flex items-center justify-center rounded-xl text-sm font-medium transition-all",
                isDisabled && "text-gray-300 cursor-not-allowed",
                !isDisabled && !isSelected && "text-gray-700 hover:bg-indigo-50 hover:text-indigo-700",
                isToday && !isSelected && "border border-indigo-300 text-indigo-600",
                isSelected && "bg-indigo-600 text-white shadow-sm"
              )}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function BookingFlow({ profile }: { profile: Profile }) {
  const router = useRouter();

  const [step, setStep] = useState<Step>("service");
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [slots, setSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [form, setForm] = useState({ clientName: "", clientPhone: "", notes: "" });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // ── Handlers ──

  function selectService(service: Service) {
    setSelectedService(service);
    setSelectedDate("");
    setSelectedTime("");
    setSlots([]);
    setStep("datetime");
  }

  async function selectDate(date: string) {
    setSelectedDate(date);
    setSelectedTime("");
    setSlots([]);
    setLoadingSlots(true);

    try {
      const res = await fetch(
        `/api/book/${profile.slug}/slots?serviceId=${selectedService!.id}&date=${date}`
      );
      const data = await res.json();
      setSlots(data.slots ?? []);
    } catch {
      setSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  }

  function selectTime(time: string) {
    setSelectedTime(time);
    setStep("form");
  }

  async function submitBooking() {
    if (!selectedService || !selectedDate || !selectedTime) return;
    setSubmitting(true);
    setSubmitError("");

    const startAt = new Date(`${selectedDate}T${selectedTime}:00Z`).toISOString();

    try {
      const res = await fetch(`/api/book/${profile.slug}/appointments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: selectedService.id,
          clientName: form.clientName,
          clientPhone: form.clientPhone,
          startAt,
          notes: form.notes || undefined,
        }),
      });
      const data = await res.json();

      if (res.ok) {
        router.push(`/${profile.slug}/confirmation?id=${data.appointment.id}`);
      } else {
        setSubmitError(
          typeof data.error === "string"
            ? data.error
            : "Une erreur est survenue. Veuillez réessayer."
        );
        setSubmitting(false);
      }
    } catch {
      setSubmitError("Impossible de contacter le serveur. Réessayez.");
      setSubmitting(false);
    }
  }

  // ── Render ──

  return (
    <div className="w-full pb-12">

      {/* ── Step 1: Service ── */}
      {step === "service" && (
        <div>
          <h2 className="text-base font-semibold text-gray-900 mb-4">
            Choisissez un service
          </h2>

          {profile.services.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">
              Aucun service disponible pour le moment.
            </p>
          ) : (
            <div className="space-y-3">
              {profile.services.map((s) => (
                <button
                  key={s.id}
                  onClick={() => selectService(s)}
                  className="w-full text-left bg-white rounded-2xl border border-gray-200 hover:border-indigo-300 hover:shadow-sm p-4 transition-all group"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-gray-900 group-hover:text-indigo-700 transition-colors">
                        {s.name}
                      </p>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                        <span className="flex items-center gap-1">
                          <Clock className="size-3" />
                          {formatDuration(s.durationMin)}
                        </span>
                        {s.price !== null && (
                          <span className="flex items-center gap-1">
                            <CreditCard className="size-3" />
                            {formatPrice(s.price)}
                          </span>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="size-4 text-gray-300 group-hover:text-indigo-500 transition-colors shrink-0" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Step 2: Date + Time (calendar view) ── */}
      {step === "datetime" && selectedService && (
        <div>
          {/* Back + title */}
          <button
            onClick={() => setStep("service")}
            className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-700 transition-colors mb-4"
          >
            <ChevronLeft className="size-4" />
            Retour
          </button>

          <div className="mb-5">
            <h2 className="text-base font-semibold text-gray-900">
              Choisissez une date et un horaire
            </h2>
            <p className="text-sm text-gray-400 mt-0.5">
              {selectedService.name} · {formatDuration(selectedService.durationMin)}
            </p>
          </div>

          {/* Split layout: calendar left, slots right */}
          <div className="flex flex-col lg:flex-row gap-4">

            {/* Calendar */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5 lg:w-[320px] shrink-0">
              <BookingCalendar
                selectedDate={selectedDate}
                onSelectDate={selectDate}
              />
            </div>

            {/* Slots panel */}
            <div className="flex-1 bg-white rounded-2xl border border-gray-200 p-5 min-h-[200px]">
              {!selectedDate ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-8">
                  <CalendarDays className="size-8 text-gray-300 mb-3" />
                  <p className="text-sm text-gray-400">
                    Cliquez sur une date pour voir<br />les créneaux disponibles
                  </p>
                </div>
              ) : loadingSlots ? (
                <div className="h-full flex items-center justify-center py-8">
                  <Loader2 className="size-5 animate-spin text-indigo-400" />
                </div>
              ) : slots.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-8">
                  <p className="text-sm font-medium text-gray-600">
                    Aucun créneau disponible
                  </p>
                  <p className="text-xs text-gray-400 mt-1 capitalize">
                    {formatFullDate(selectedDate)}
                  </p>
                  <p className="text-xs text-indigo-600 mt-3">
                    Essayez une autre date →
                  </p>
                </div>
              ) : (
                <div>
                  <p className="text-sm font-semibold text-gray-700 mb-3 capitalize">
                    {formatFullDate(selectedDate)}
                  </p>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {slots.map((time) => (
                      <button
                        key={time}
                        onClick={() => selectTime(time)}
                        className={cn(
                          "py-2.5 rounded-xl text-sm font-medium border transition-all",
                          selectedTime === time
                            ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                            : "bg-gray-50 text-gray-700 border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                        )}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Step 3: Form ── */}
      {step === "form" && selectedService && selectedDate && selectedTime && (
        <div>
          <button
            onClick={() => { setSelectedTime(""); setStep("datetime"); }}
            className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-700 transition-colors mb-4"
          >
            <ChevronLeft className="size-4" />
            Retour
          </button>

          {/* Recap */}
          <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4 mb-5 space-y-1">
            <p className="text-sm font-semibold text-indigo-900">{selectedService.name}</p>
            <p className="text-sm text-indigo-600 capitalize">
              {formatFullDate(selectedDate)} à {selectedTime}
            </p>
            <div className="flex items-center gap-3 text-xs text-indigo-500">
              <span className="flex items-center gap-1">
                <Clock className="size-3" />
                {formatDuration(selectedService.durationMin)}
              </span>
              {selectedService.price !== null && (
                <span className="flex items-center gap-1">
                  <CreditCard className="size-3" />
                  {formatPrice(selectedService.price)}
                </span>
              )}
            </div>
          </div>

          <h2 className="text-base font-semibold text-gray-900 mb-4">Vos informations</h2>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="clientName">Prénom et nom</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
                <Input
                  id="clientName"
                  placeholder="Amina Koné"
                  className="pl-9"
                  value={form.clientName}
                  onChange={(e) => setForm((f) => ({ ...f, clientName: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="clientPhone">Numéro WhatsApp</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
                <Input
                  id="clientPhone"
                  placeholder="+228 90 00 00 00"
                  className="pl-9"
                  type="tel"
                  value={form.clientPhone}
                  onChange={(e) => setForm((f) => ({ ...f, clientPhone: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="notes">
                Notes{" "}
                <span className="text-gray-400 font-normal">(optionnel)</span>
              </Label>
              <textarea
                id="notes"
                placeholder="Précisions sur votre demande..."
                rows={3}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm outline-none transition-colors placeholder:text-gray-400 focus:border-indigo-500 focus:bg-white resize-none"
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              />
            </div>

            {submitError && (
              <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-3.5 py-2.5">
                {submitError}
              </p>
            )}

            <button
              onClick={submitBooking}
              disabled={
                submitting ||
                form.clientName.trim().length < 2 ||
                form.clientPhone.trim().length < 8
              }
              className="w-full h-12 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold rounded-xl text-sm transition-colors"
            >
              {submitting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                "Confirmer le rendez-vous"
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
