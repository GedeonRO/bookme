"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { CardSkeleton } from "@/components/ui/skeleton";

const DAYS = [
  { value: 1, label: "Lundi" },
  { value: 2, label: "Mardi" },
  { value: 3, label: "Mercredi" },
  { value: 4, label: "Jeudi" },
  { value: 5, label: "Vendredi" },
  { value: 6, label: "Samedi" },
  { value: 0, label: "Dimanche" },
];

type Rule = { dayOfWeek: number; startTime: string; endTime: string };

const DEFAULT_HOURS = { startTime: "09:00", endTime: "18:00" };

const timeInputClass =
  "h-9 rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none transition-colors focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/20";

export default function AvailabilityPage() {
  const [schedule, setSchedule] = useState<Record<number, Rule | null>>(
    Object.fromEntries(DAYS.map((d) => [d.value, null]))
  );
  const [initialLoad, setInitialLoad] = useState(true);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/availability")
      .then((r) => r.json())
      .then((data: Rule[]) => {
        const map: Record<number, Rule | null> = Object.fromEntries(
          DAYS.map((d) => [d.value, null])
        );
        data.forEach((rule) => { map[rule.dayOfWeek] = rule; });
        setSchedule(map);
        setInitialLoad(false);
      });
  }, []);

  function toggleDay(day: number) {
    setSaved(false);
    setSchedule((prev) => ({
      ...prev,
      [day]: prev[day] ? null : { dayOfWeek: day, ...DEFAULT_HOURS },
    }));
  }

  function updateTime(day: number, field: "startTime" | "endTime", value: string) {
    setSaved(false);
    setSchedule((prev) => ({
      ...prev,
      [day]: { ...prev[day]!, [field]: value },
    }));
  }

  async function handleSave() {
    setLoading(true);
    setSaved(false);
    const rules = Object.values(schedule).filter(Boolean) as Rule[];
    const res = await fetch("/api/availability", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(rules),
    });
    if (res.ok) setSaved(true);
    setLoading(false);
  }

  if (initialLoad) return <CardSkeleton rows={7} />;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100">
        <h2 className="font-semibold text-gray-900">Mes disponibilités</h2>
        <p className="text-sm text-gray-400 mt-0.5">
          Sélectionnez vos jours et horaires de travail.
        </p>
      </div>

      <div className="px-5 py-5 space-y-3">
        {DAYS.map(({ value, label }) => {
          const rule = schedule[value];
          const active = !!rule;

          return (
            <div key={value} className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => toggleDay(value)}
                className={`w-24 shrink-0 text-sm h-9 px-3 rounded-xl border font-medium transition-colors ${
                  active
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "text-gray-500 border-gray-200 hover:border-gray-300"
                }`}
              >
                {label}
              </button>

              {active ? (
                <div className="flex items-center gap-2 flex-1">
                  <input
                    type="time"
                    value={rule.startTime}
                    onChange={(e) => updateTime(value, "startTime", e.target.value)}
                    className={timeInputClass}
                  />
                  <span className="text-gray-300 text-sm">→</span>
                  <input
                    type="time"
                    value={rule.endTime}
                    onChange={(e) => updateTime(value, "endTime", e.target.value)}
                    className={timeInputClass}
                  />
                </div>
              ) : (
                <span className="text-sm text-gray-300">Fermé</span>
              )}
            </div>
          );
        })}

        <div className="pt-2 flex items-center gap-3">
          <button
            onClick={handleSave}
            disabled={loading}
            className="flex-1 h-10 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold rounded-xl text-sm transition-colors"
          >
            {loading ? <Loader2 className="size-4 animate-spin" /> : "Enregistrer"}
          </button>

          {saved && (
            <span className="flex items-center gap-1.5 text-sm text-green-600 font-medium">
              <CheckCircle2 className="size-4" /> Enregistré
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
