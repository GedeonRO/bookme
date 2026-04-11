"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronLeft, Clock, CreditCard, Loader2, CalendarDays, User, Phone } from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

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

type Step = "service" | "date" | "time" | "form";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatDuration(min: number): string {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m > 0 ? `${h}h${String(m).padStart(2, "0")}` : `${h}h`;
}

function formatPrice(price: number | null): string {
  if (price === null || price === 0) return "Gratuit";
  return `${price.toLocaleString("fr-FR")} FCFA`;
}

/** Returns the next `count` days as YYYY-MM-DD strings starting from today. */
function getNextDays(count: number): string[] {
  return Array.from({ length: count }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d.toISOString().split("T")[0];
  });
}

function formatDateLabel(dateStr: string, locale: string) {
  const date = new Date(`${dateStr}T12:00:00Z`);
  const day = date.toLocaleDateString(locale === "fr" ? "fr-FR" : "en-US", {
    weekday: "short",
  });
  const num = date.getDate();
  const month = date.toLocaleDateString(locale === "fr" ? "fr-FR" : "en-US", {
    month: "short",
  });
  return { day, num, month };
}

function formatFullDate(dateStr: string, locale: string): string {
  const date = new Date(`${dateStr}T12:00:00Z`);
  return date.toLocaleDateString(locale === "fr" ? "fr-FR" : "en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// ─── Component ────────────────────────────────────────────────────────────────

export function BookingFlow({ profile }: { profile: Profile }) {
  const router = useRouter();
  const params = useParams<{ locale: string }>();
  const locale = params.locale ?? "fr";

  const [step, setStep] = useState<Step>("service");
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [slots, setSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [form, setForm] = useState({ clientName: "", clientPhone: "", notes: "" });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string>("");

  const dates = getNextDays(30);

  // ── Step handlers ──

  function selectService(service: Service) {
    setSelectedService(service);
    setSelectedDate("");
    setSelectedTime("");
    setSlots([]);
    setStep("date");
  }

  async function selectDate(date: string) {
    setSelectedDate(date);
    setSelectedTime("");
    setSlots([]);
    setStep("time");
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
        router.push(
          `/${locale}/${profile.slug}/confirmation?id=${data.appointment.id}`
        );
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

  function goBack() {
    if (step === "date") setStep("service");
    else if (step === "time") setStep("date");
    else if (step === "form") setStep("time");
  }

  // ── Render ──

  return (
    <div className="w-full max-w-lg mx-auto pb-12">
      {/* Back button */}
      {step !== "service" && (
        <button
          onClick={goBack}
          className="flex items-center gap-1 text-sm text-muted-foreground mb-6 hover:text-foreground transition-colors"
        >
          <ChevronLeft className="size-4" />
          Retour
        </button>
      )}

      {/* ── Step 1: Service selection ── */}
      {step === "service" && (
        <div>
          <h2 className="text-lg font-semibold mb-4">Choisissez un service</h2>
          <div className="flex flex-col gap-3">
            {profile.services.length === 0 && (
              <p className="text-muted-foreground text-sm">
                Aucun service disponible pour le moment.
              </p>
            )}
            {profile.services.map((service) => (
              <button
                key={service.id}
                onClick={() => selectService(service)}
                className="w-full text-left"
              >
                <Card className="hover:ring-indigo-500 transition-all cursor-pointer">
                  <CardContent className="flex items-center justify-between gap-4 py-4">
                    <div>
                      <p className="font-medium">{service.name}</p>
                      <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="size-3.5" />
                          {formatDuration(service.durationMin)}
                        </span>
                        {service.price !== null && (
                          <span className="flex items-center gap-1">
                            <CreditCard className="size-3.5" />
                            {formatPrice(service.price)}
                          </span>
                        )}
                      </div>
                    </div>
                    <ChevronLeft className="size-5 rotate-180 text-muted-foreground shrink-0" />
                  </CardContent>
                </Card>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Step 2: Date selection ── */}
      {step === "date" && selectedService && (
        <div>
          <div className="mb-4">
            <h2 className="text-lg font-semibold">Choisissez une date</h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              {selectedService.name} · {formatDuration(selectedService.durationMin)}
            </p>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4">
            {dates.map((dateStr) => {
              const { day, num, month } = formatDateLabel(dateStr, locale);
              const isSelected = dateStr === selectedDate;
              return (
                <button
                  key={dateStr}
                  onClick={() => selectDate(dateStr)}
                  className={[
                    "flex flex-col items-center min-w-[3.5rem] rounded-xl py-2.5 px-3 border transition-all text-sm shrink-0",
                    isSelected
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : "bg-white border-gray-200 hover:border-indigo-300",
                  ].join(" ")}
                >
                  <span className="text-xs capitalize opacity-70">{day}</span>
                  <span className="text-lg font-semibold leading-tight">{num}</span>
                  <span className="text-xs capitalize opacity-70">{month}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Step 3: Time slot selection ── */}
      {step === "time" && selectedService && selectedDate && (
        <div>
          <div className="mb-4">
            <h2 className="text-lg font-semibold">Choisissez un horaire</h2>
            <p className="text-sm text-muted-foreground mt-0.5 capitalize">
              {formatFullDate(selectedDate, locale)}
            </p>
          </div>

          {loadingSlots ? (
            <div className="flex justify-center py-12">
              <Loader2 className="size-6 animate-spin text-muted-foreground" />
            </div>
          ) : slots.length === 0 ? (
            <div className="text-center py-12">
              <CalendarDays className="size-8 mx-auto mb-3 text-muted-foreground" />
              <p className="text-muted-foreground text-sm">
                Aucun créneau disponible ce jour.
              </p>
              <button
                onClick={() => setStep("date")}
                className="text-sm text-indigo-600 mt-2 hover:underline"
              >
                Choisir une autre date
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {slots.map((time) => (
                <Button
                  key={time}
                  variant={selectedTime === time ? "default" : "outline"}
                  onClick={() => selectTime(time)}
                  className="w-full"
                >
                  {time}
                </Button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Step 4: Contact form ── */}
      {step === "form" && selectedService && selectedDate && selectedTime && (
        <div>
          <div className="mb-5">
            <h2 className="text-lg font-semibold">Vos informations</h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              {selectedService.name} · {formatFullDate(selectedDate, locale)} à{" "}
              {selectedTime}
            </p>
          </div>

          <div className="flex flex-col gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="clientName">Prénom et nom</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  id="clientName"
                  placeholder="Amina Koné"
                  className="pl-9"
                  value={form.clientName}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, clientName: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="clientPhone">Numéro WhatsApp</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  id="clientPhone"
                  placeholder="+228 90 00 00 00"
                  className="pl-9"
                  type="tel"
                  value={form.clientPhone}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, clientPhone: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="notes">
                Notes{" "}
                <span className="text-muted-foreground font-normal">(optionnel)</span>
              </Label>
              <textarea
                id="notes"
                placeholder="Précisions sur votre demande..."
                rows={3}
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 resize-none"
                value={form.notes}
                onChange={(e) =>
                  setForm((f) => ({ ...f, notes: e.target.value }))
                }
              />
            </div>

            {submitError && (
              <p className="text-sm text-destructive">{submitError}</p>
            )}

            <Button
              onClick={submitBooking}
              disabled={
                submitting ||
                form.clientName.trim().length < 2 ||
                form.clientPhone.trim().length < 8
              }
              className="w-full mt-1"
              size="lg"
            >
              {submitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Confirmation...
                </>
              ) : (
                "Confirmer le rendez-vous"
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
