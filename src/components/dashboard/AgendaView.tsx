"use client";

import { useState, useEffect } from "react";
import {
  CalendarDays,
  Clock,
  Phone,
  Copy,
  Check,
  Loader2,
  Ban,
  ChevronRight,
  ChevronLeft,
  Calendar,
  Pencil,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type AppointmentItem = {
  id: string;
  clientName: string;
  clientPhone: string;
  startAt: string;
  endAt: string;
  status: "CONFIRMED" | "CANCELLED" | "COMPLETED" | "NO_SHOW";
  notes: string | null;
  serviceId: string;
  service: {
    name: string;
    durationMin: number;
    price: number | null;
  };
};

type Props = {
  initialAppointments: AppointmentItem[];
  userName: string;
  slug: string;
};

// ─── Edit panel ───────────────────────────────────────────────────────────────

function EditPanel({
  apt,
  slug,
  onUpdated,
  onClose,
}: {
  apt: AppointmentItem;
  slug: string;
  onUpdated: (id: string, newStart: string, newEnd: string) => void;
  onClose: () => void;
}) {
  const todayStr = new Date().toISOString().split("T")[0];
  const [date, setDate] = useState(apt.startAt.split("T")[0]);
  const [slots, setSlots] = useState<string[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!date) return;
    setLoadingSlots(true);
    setSelectedSlot(null);
    fetch(`/api/book/${slug}/slots?serviceId=${apt.serviceId}&date=${date}`)
      .then((r) => r.json())
      .then((data: { slots?: string[] }) => setSlots(data.slots ?? []))
      .catch(() => setSlots([]))
      .finally(() => setLoadingSlots(false));
  }, [date, slug, apt.serviceId]);

  async function handleSave() {
    if (!selectedSlot) return;
    setSaving(true);
    setError(null);

    const startAt = new Date(`${date}T${selectedSlot}:00Z`).toISOString();
    const res = await fetch(`/api/appointments/${apt.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ startAt }),
    });

    if (!res.ok) {
      const d = await res.json();
      setError(d.error ?? "Erreur");
      setSaving(false);
      return;
    }

    const updated = await res.json();
    onClose();
    onUpdated(apt.id, updated.startAt, updated.endAt);
  }

  return (
    <div className="mt-3 ml-[4.5rem] rounded-xl border border-indigo-100 bg-indigo-50 p-3 space-y-3">
      <p className="text-xs font-semibold text-indigo-700">Modifier le rendez-vous</p>

      <div className="space-y-1">
        <p className="text-xs text-indigo-600 font-medium">Nouvelle date</p>
        <input
          type="date"
          value={date}
          min={todayStr}
          onChange={(e) => setDate(e.target.value)}
          className="h-9 rounded-lg border border-indigo-200 bg-white px-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-colors"
        />
      </div>

      {date && (
        <div className="space-y-1">
          <p className="text-xs text-indigo-600 font-medium">Créneau disponible</p>
          {loadingSlots ? (
            <p className="text-xs text-indigo-400">Chargement…</p>
          ) : slots.length === 0 ? (
            <p className="text-xs text-indigo-400">Aucun créneau disponible ce jour.</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {slots.map((s) => (
                <button
                  key={s}
                  onClick={() => setSelectedSlot(s)}
                  className={cn(
                    "text-xs font-medium px-2.5 py-1.5 rounded-lg border transition-colors",
                    selectedSlot === s
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : "bg-white text-indigo-700 border-indigo-200 hover:border-indigo-400"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {error && <p className="text-xs text-red-600">{error}</p>}

      <div className="flex items-center gap-2">
        <button
          onClick={handleSave}
          disabled={!selectedSlot || saving}
          className="inline-flex items-center gap-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg disabled:opacity-50 transition-colors"
        >
          {saving ? <Loader2 className="size-3 animate-spin" /> : <Check className="size-3" />}
          Confirmer
        </button>
        <button
          onClick={onClose}
          disabled={saving}
          className="text-xs text-indigo-500 hover:text-indigo-700 transition-colors"
        >
          Annuler
        </button>
      </div>
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}

function dayKey(iso: string) {
  return iso.split("T")[0]; // YYYY-MM-DD
}

function formatDayLabel(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);

  const sameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  if (sameDay(d, today)) return "Aujourd'hui";
  if (sameDay(d, tomorrow)) return "Demain";
  return d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
}

function toDateStr(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function getCalendarDays(year: number, month: number): (number | null)[] {
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset = (firstDay.getDay() + 6) % 7;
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

const STATUS_CONFIG = {
  CONFIRMED: { label: "Confirmé",  classes: "bg-green-50 text-green-700 border-green-200" },
  CANCELLED: { label: "Annulé",    classes: "bg-red-50 text-red-600 border-red-200" },
  COMPLETED: { label: "Terminé",   classes: "bg-gray-100 text-gray-500 border-gray-200" },
  NO_SHOW:   { label: "Absent",    classes: "bg-orange-50 text-orange-600 border-orange-200" },
};

// ─── Appointment row ───────────────────────────────────────────────────────────

function AppointmentRow({
  apt,
  slug,
  onCancelled,
  onUpdated,
  showCancel,
  compact = false,
}: {
  apt: AppointmentItem;
  slug: string;
  onCancelled: (id: string) => void;
  onUpdated: (id: string, newStart: string, newEnd: string) => void;
  showCancel: boolean;
  compact?: boolean;
}) {
  const [mode, setMode] = useState<"idle" | "cancel" | "edit">("idle");
  const [motif, setMotif] = useState("");
  const [loading, setLoading] = useState(false);
  const status = STATUS_CONFIG[apt.status];

  async function handleCancel() {
    setLoading(true);
    await fetch(`/api/appointments/${apt.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "CANCELLED", motif: motif.trim() || undefined }),
    });
    setLoading(false);
    setMode("idle");
    setMotif("");
    onCancelled(apt.id);
  }

  return (
    <div
      className={cn(
        "flex flex-col transition-colors",
        compact ? "px-4 py-3" : "px-5 py-4",
        apt.status === "CANCELLED" && "opacity-60"
      )}
    >
      <div className="flex items-start gap-4">
        {/* Time */}
        <div className="shrink-0 w-14 text-right">
          <p className="text-sm font-bold text-gray-900">{formatTime(apt.startAt)}</p>
          <p className="text-xs text-gray-400">{formatTime(apt.endAt)}</p>
        </div>

        {/* Dot + line */}
        <div className="shrink-0 flex flex-col items-center gap-1 pt-1.5">
          <div className="size-1.5 rounded-full bg-indigo-400" />
          <div className="w-px flex-1 min-h-[28px] bg-gray-200" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">{apt.clientName}</p>
              <div className="flex flex-wrap items-center gap-2 mt-0.5 text-xs text-gray-400">
                <span className="flex items-center gap-1">
                  <Phone className="size-3 shrink-0" />
                  {apt.clientPhone}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="size-3 shrink-0" />
                  {apt.service.name}
                  {apt.service.price
                    ? ` · ${apt.service.price.toLocaleString("fr-FR")} FCFA`
                    : ""}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className={cn("text-xs font-medium px-2 py-1 rounded-lg border", status.classes)}>
                {status.label}
              </span>

              {showCancel && apt.status === "CONFIRMED" && mode === "idle" && (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setMode("edit")}
                    className="text-xs text-gray-400 hover:text-indigo-500 transition-colors flex items-center gap-1"
                  >
                    <Pencil className="size-3" />
                    Modifier
                  </button>
                  <button
                    onClick={() => { setMotif(""); setMode("cancel"); }}
                    className="text-xs text-gray-400 hover:text-red-500 transition-colors flex items-center gap-1"
                  >
                    <Ban className="size-3" />
                    Annuler
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Panneau modification */}
      {mode === "edit" && (
        <EditPanel
          apt={apt}
          slug={slug}
          onUpdated={onUpdated}
          onClose={() => setMode("idle")}
        />
      )}

      {/* Panneau de confirmation d'annulation */}
      {mode === "cancel" && (
        <div className="mt-3 ml-[4.5rem] rounded-xl border border-red-100 bg-red-50 p-3 space-y-2.5">
          <p className="text-xs font-semibold text-red-700">Annuler ce rendez-vous ?</p>
          <textarea
            value={motif}
            onChange={(e) => setMotif(e.target.value)}
            placeholder="Motif (optionnel) — ex : je suis malade, j'ai eu un imprévu…"
            rows={2}
            maxLength={300}
            className="w-full text-xs rounded-lg border border-red-200 bg-white px-3 py-2 text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-red-300 resize-none"
          />
          <p className="text-[10px] text-red-400">
            Le client recevra un message WhatsApp avec ce motif s&apos;il est renseigné.
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCancel}
              disabled={loading}
              className="inline-flex items-center gap-1.5 text-xs font-semibold bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg disabled:opacity-60 transition-colors"
            >
              {loading ? <Loader2 className="size-3 animate-spin" /> : <Ban className="size-3" />}
              Confirmer l&apos;annulation
            </button>
            <button
              onClick={() => { setMode("idle"); setMotif(""); }}
              disabled={loading}
              className="text-xs text-gray-500 hover:text-gray-700 transition-colors"
            >
              Garder le RDV
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Dashboard Calendar ────────────────────────────────────────────────────────

function DashboardCalendar({
  appointments,
  slug,
  onCancelled,
  onUpdated,
}: {
  appointments: AppointmentItem[];
  slug: string;
  onCancelled: (id: string) => void;
  onUpdated: (id: string, newStart: string, newEnd: string) => void;
}) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  // Build a map: YYYY-MM-DD → appointments[]
  const byDay: Record<string, AppointmentItem[]> = {};
  for (const apt of appointments) {
    if (apt.status === "CANCELLED") continue;
    const key = dayKey(apt.startAt);
    if (!byDay[key]) byDay[key] = [];
    byDay[key].push(apt);
  }

  const days = getCalendarDays(viewYear, viewMonth);
  const todayStr = toDateStr(today.getFullYear(), today.getMonth(), today.getDate());

  function prevMonth() {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11); }
    else setViewMonth(m => m - 1);
    setSelectedDay(null);
  }

  function nextMonth() {
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0); }
    else setViewMonth(m => m + 1);
    setSelectedDay(null);
  }

  const selectedDayApts = selectedDay ? (byDay[selectedDay] ?? []) : [];

  return (
    <div className="flex flex-col lg:flex-row gap-0">
      {/* Calendar grid */}
      <div className="flex-1 p-5">
        {/* Month nav */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={prevMonth}
            className="size-8 flex items-center justify-center rounded-xl text-gray-400 hover:bg-gray-100 transition-colors"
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
            <div key={i} className="text-center text-xs font-medium text-gray-400 py-1.5">
              {d}
            </div>
          ))}
        </div>

        {/* Day cells */}
        <div className="grid grid-cols-7 gap-y-1">
          {days.map((day, i) => {
            if (!day) return <div key={i} />;

            const dateStr = toDateStr(viewYear, viewMonth, day);
            const isToday = dateStr === todayStr;
            const isSelected = dateStr === selectedDay;
            const aptCount = byDay[dateStr]?.length ?? 0;

            return (
              <button
                key={i}
                onClick={() => setSelectedDay(isSelected ? null : dateStr)}
                className={cn(
                  "relative mx-auto w-10 h-10 flex items-center justify-center rounded-xl text-sm font-medium transition-all",
                  isSelected
                    ? "bg-indigo-600 text-white shadow-sm"
                    : isToday
                    ? "border border-indigo-300 text-indigo-700"
                    : "text-gray-700 hover:bg-gray-100"
                )}
              >
                {day}
                {aptCount > 0 && (
                  <span
                    className={cn(
                      "absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] flex items-center justify-center text-[10px] font-bold rounded-full px-1 leading-none",
                      isSelected
                        ? "bg-white text-indigo-600"
                        : "bg-indigo-500 text-white"
                    )}
                  >
                    {aptCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Day detail panel */}
      <div
        className={cn(
          "lg:w-72 lg:border-l lg:border-gray-100 border-t border-gray-100",
          !selectedDay && "hidden lg:block"
        )}
      >
        {!selectedDay ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8 text-gray-400">
            <Calendar className="size-8 mb-3 opacity-30" />
            <p className="text-sm">Cliquez sur un jour<br />pour voir les RDV</p>
          </div>
        ) : (
          <div>
            <div className="px-5 py-4 border-b border-gray-100">
              <p className="text-sm font-semibold text-gray-900 capitalize">
                {formatDayLabel(selectedDay + "T12:00:00")}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                {selectedDayApts.length === 0
                  ? "Aucun rendez-vous"
                  : `${selectedDayApts.length} rendez-vous`}
              </p>
            </div>

            {selectedDayApts.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center px-6 py-10">
                <p className="text-sm text-gray-400">Journée libre</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {selectedDayApts
                  .sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime())
                  .map((apt) => (
                    <AppointmentRow
                      key={apt.id}
                      apt={apt}
                      slug={slug}
                      onCancelled={onCancelled}
                      onUpdated={onUpdated}
                      showCancel={new Date(apt.startAt) > new Date()}
                      compact
                    />
                  ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Empty state ───────────────────────────────────────────────────────────────

function EmptyState({
  icon,
  title,
  desc,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center text-center py-16 px-6">
      <div className="size-12 rounded-2xl bg-gray-50 flex items-center justify-center mb-3">
        {icon}
      </div>
      <p className="font-semibold text-gray-700">{title}</p>
      <p className="text-sm text-gray-400 mt-1 max-w-xs">{desc}</p>
      {action}
    </div>
  );
}

// ─── Main component ────────────────────────────────────────────────────────────

type Tab = "upcoming" | "past" | "cancelled" | "calendar";

export function AgendaView({ initialAppointments, userName, slug }: Props) {
  const [appointments, setAppointments] = useState(initialAppointments);
  const [tab, setTab] = useState<Tab>("upcoming");
  const [copied, setCopied] = useState(false);

  const now = new Date();

  const upcoming = appointments
    .filter((a) => new Date(a.startAt) >= now && a.status !== "CANCELLED")
    .sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime());

  const past = appointments
    .filter((a) => new Date(a.startAt) < now && a.status !== "CANCELLED")
    .sort((a, b) => new Date(b.startAt).getTime() - new Date(a.startAt).getTime());

  const cancelled = appointments
    .filter((a) => a.status === "CANCELLED")
    .sort((a, b) => new Date(b.startAt).getTime() - new Date(a.startAt).getTime());

  const thisMonth = appointments.filter((a) => {
    const d = new Date(a.startAt);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  function handleCancelled(id: string) {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: "CANCELLED" } : a))
    );
  }

  function handleUpdated(id: string, newStart: string, newEnd: string) {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, startAt: newStart, endAt: newEnd } : a))
    );
  }

  async function copyLink() {
    await navigator.clipboard.writeText(`${window.location.origin}/${slug}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  // Group upcoming by day
  const groupedUpcoming: Record<string, AppointmentItem[]> = {};
  for (const apt of upcoming) {
    const key = dayKey(apt.startAt);
    if (!groupedUpcoming[key]) groupedUpcoming[key] = [];
    groupedUpcoming[key].push(apt);
  }

  const TABS = [
    { id: "upcoming"   as Tab, label: "À venir",   icon: CalendarDays, count: upcoming.length },
    { id: "calendar"   as Tab, label: "Calendrier", icon: Calendar,     count: null },
    { id: "past"       as Tab, label: "Historique", icon: Clock,        count: past.length },
    { id: "cancelled"  as Tab, label: "Annulés",    icon: Ban,          count: cancelled.length },
  ];

  return (
    <div className="space-y-6">

      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Bonjour, {userName} 👋</h1>
          <p className="text-sm text-gray-400 mt-0.5">Voici votre agenda.</p>
        </div>

        <button
          onClick={copyLink}
          className={cn(
            "inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-all",
            copied
              ? "bg-green-50 border-green-200 text-green-700"
              : "bg-white border-gray-200 text-gray-700 hover:border-indigo-300 hover:text-indigo-700"
          )}
        >
          {copied ? <><Check className="size-4" />Lien copié !</> : <><Copy className="size-4" />Copier mon lien</>}
        </button>
      </div>

      {/* ── Stats ── */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "À venir",     value: upcoming.length,     color: "text-indigo-600" },
          { label: "Ce mois-ci",  value: thisMonth.length,    color: "text-violet-600" },
          { label: "Total RDV",   value: appointments.filter((a) => a.status !== "CANCELLED").length, color: "text-gray-700" },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-2xl border border-gray-100 px-4 py-3.5">
            <p className={cn("text-2xl font-extrabold", s.color)}>{s.value}</p>
            <p className="text-xs text-gray-400 mt-0.5 font-medium">{s.label}</p>
          </div>
        ))}
      </div>

      {/* ── Tabs + content ── */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">

        {/* Tabs */}
        <div className="flex border-b border-gray-100 px-2 pt-2">
          {TABS.map(({ id, label, icon: Icon, count }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={cn(
                "flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-t-xl border-b-2 transition-colors whitespace-nowrap",
                tab === id
                  ? "border-indigo-600 text-indigo-600"
                  : "border-transparent text-gray-500 hover:text-gray-800"
              )}
            >
              <Icon className="size-3.5" />
              {label}
              {count !== null && count > 0 && (
                <span className={cn(
                  "ml-1 text-xs font-semibold px-1.5 py-0.5 rounded-full",
                  tab === id ? "bg-indigo-100 text-indigo-700" : "bg-gray-100 text-gray-500"
                )}>
                  {count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ── À venir ── */}
        {tab === "upcoming" && (
          Object.keys(groupedUpcoming).length === 0 ? (
            <EmptyState
              icon={<CalendarDays className="size-6 text-indigo-400" />}
              title="Aucun rendez-vous à venir"
              desc="Partagez votre lien pour recevoir vos premières réservations."
              action={
                <button
                  onClick={copyLink}
                  className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
                >
                  <Copy className="size-4" />
                  Copier mon lien
                  <ChevronRight className="size-4" />
                </button>
              }
            />
          ) : (
            <div className="divide-y divide-gray-100">
              {Object.entries(groupedUpcoming).map(([key, apts]) => (
                <div key={key}>
                  <div className="px-5 py-2 bg-gray-50 border-b border-gray-100">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide capitalize">
                      {formatDayLabel(apts[0].startAt)}
                    </p>
                  </div>
                  <div className="divide-y divide-gray-50">
                    {apts.map((apt) => (
                      <AppointmentRow key={apt.id} apt={apt} slug={slug} onCancelled={handleCancelled} onUpdated={handleUpdated} showCancel />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {/* ── Historique ── */}
        {tab === "past" && (
          past.length === 0 ? (
            <EmptyState
              icon={<Clock className="size-6 text-gray-400" />}
              title="Aucun historique"
              desc="Vos rendez-vous passés apparaîtront ici."
            />
          ) : (
            <div className="divide-y divide-gray-100">
              {past.map((apt) => (
                <AppointmentRow key={apt.id} apt={apt} slug={slug} onCancelled={handleCancelled} onUpdated={handleUpdated} showCancel={false} />
              ))}
            </div>
          )
        )}

        {/* ── Annulés ── */}
        {tab === "cancelled" && (
          cancelled.length === 0 ? (
            <EmptyState
              icon={<Ban className="size-6 text-gray-400" />}
              title="Aucun rendez-vous annulé"
              desc="Les rendez-vous annulés apparaîtront ici."
            />
          ) : (
            <div className="divide-y divide-gray-100">
              {cancelled.map((apt) => (
                <AppointmentRow key={apt.id} apt={apt} slug={slug} onCancelled={handleCancelled} onUpdated={handleUpdated} showCancel={false} />
              ))}
            </div>
          )
        )}

        {/* ── Calendrier ── */}
        {tab === "calendar" && (
          <DashboardCalendar appointments={appointments} slug={slug} onCancelled={handleCancelled} onUpdated={handleUpdated} />
        )}
      </div>
    </div>
  );
}
