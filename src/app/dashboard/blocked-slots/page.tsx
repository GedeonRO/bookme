"use client";

import { useEffect, useState } from "react";
import { Loader2, Plus, Trash2, Ban } from "lucide-react";
import { CardSkeleton } from "@/components/ui/skeleton";

type BlockedSlot = {
  id: string;
  startAt: string;
  endAt: string;
  reason: string | null;
};

function formatSlot(startAt: string, endAt: string): string {
  const start = new Date(startAt);
  const end = new Date(endAt);
  const date = start.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  const s = start.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  const e = end.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  return `${date} · ${s} – ${e}`;
}

function toLocalDatetimeValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function BlockedSlotsPage() {
  const [slots, setSlots] = useState<BlockedSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  const now = new Date();
  const roundedNow = new Date(Math.ceil(now.getTime() / (30 * 60_000)) * (30 * 60_000));
  const roundedEnd = new Date(roundedNow.getTime() + 60 * 60_000);

  const [form, setForm] = useState({
    startAt: toLocalDatetimeValue(roundedNow),
    endAt: toLocalDatetimeValue(roundedEnd),
    reason: "",
  });

  useEffect(() => {
    fetch("/api/blocked-slots")
      .then((r) => r.json())
      .then((data) => { setSlots(data); setLoading(false); });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});

    const body = {
      startAt: new Date(form.startAt).toISOString(),
      endAt: new Date(form.endAt).toISOString(),
      reason: form.reason || undefined,
    };

    const res = await fetch("/api/blocked-slots", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await res.json();
    if (!res.ok) {
      setErrors(data.error ?? {});
    } else {
      setSlots((prev) => [...prev, data].sort((a, b) => a.startAt.localeCompare(b.startAt)));
      const newStart = new Date(form.endAt);
      const newEnd = new Date(newStart.getTime() + 60 * 60_000);
      setForm({ startAt: toLocalDatetimeValue(newStart), endAt: toLocalDatetimeValue(newEnd), reason: "" });
    }
    setSubmitting(false);
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    await fetch(`/api/blocked-slots/${id}`, { method: "DELETE" });
    setSlots((prev) => prev.filter((s) => s.id !== id));
    setDeletingId(null);
  }

  if (loading) return <CardSkeleton rows={4} />;

  return (
    <div className="space-y-5">
      {/* Add form */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Bloquer un créneau</h2>
          <p className="text-sm text-gray-400 mt-0.5">
            Les créneaux bloqués ne seront pas proposés à vos clients.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="px-5 py-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-gray-700">Début</label>
              <input
                type="datetime-local"
                value={form.startAt}
                onChange={(e) => setForm({ ...form, startAt: e.target.value })}
                required
                className="w-full h-10 rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none transition-colors focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/20"
              />
              {errors.startAt && <p className="text-xs text-red-500">{errors.startAt[0]}</p>}
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-gray-700">Fin</label>
              <input
                type="datetime-local"
                value={form.endAt}
                onChange={(e) => setForm({ ...form, endAt: e.target.value })}
                required
                className="w-full h-10 rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none transition-colors focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/20"
              />
              {errors.endAt && <p className="text-xs text-red-500">{errors.endAt[0]}</p>}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-gray-700">Motif (optionnel)</label>
            <input
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              placeholder="Ex : Déplacement, congé…"
              maxLength={200}
              className="w-full h-10 rounded-xl border border-gray-200 bg-white px-3.5 text-sm outline-none transition-colors placeholder:text-gray-400 focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/20"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-10 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold rounded-xl text-sm transition-colors"
          >
            {submitting ? <Loader2 className="size-4 animate-spin" /> : <><Plus className="size-4" /> Bloquer ce créneau</>}
          </button>
        </form>
      </div>

      {/* List */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Créneaux bloqués</h2>
        </div>

        {slots.length === 0 ? (
          <div className="px-5 py-10 flex flex-col items-center gap-2 text-center">
            <div className="size-10 rounded-2xl bg-gray-50 flex items-center justify-center">
              <Ban className="size-5 text-gray-300" />
            </div>
            <p className="text-sm text-gray-400">Aucun créneau bloqué pour l&apos;instant.</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {slots.map((slot) => (
              <li key={slot.id} className="flex items-center justify-between px-5 py-3.5 gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {formatSlot(slot.startAt, slot.endAt)}
                  </p>
                  {slot.reason && (
                    <p className="text-xs text-gray-400 mt-0.5 truncate">{slot.reason}</p>
                  )}
                </div>
                <button
                  onClick={() => handleDelete(slot.id)}
                  disabled={deletingId === slot.id}
                  className="shrink-0 size-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                >
                  {deletingId === slot.id
                    ? <Loader2 className="size-4 animate-spin" />
                    : <Trash2 className="size-4" />}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
