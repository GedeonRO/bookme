"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const DAYS = [
  { value: 1, label: "Lundi" },
  { value: 2, label: "Mardi" },
  { value: 3, label: "Mercredi" },
  { value: 4, label: "Jeudi" },
  { value: 5, label: "Vendredi" },
  { value: 6, label: "Samedi" },
  { value: 0, label: "Dimanche" },
];

type Rule = {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
};

const DEFAULT_HOURS = { startTime: "09:00", endTime: "18:00" };

export default function AvailabilityPage() {
  const [schedule, setSchedule] = useState<Record<number, Rule | null>>(
    Object.fromEntries(DAYS.map((d) => [d.value, null]))
  );
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/availability")
      .then((r) => r.json())
      .then((data: Rule[]) => {
        const map: Record<number, Rule | null> = Object.fromEntries(
          DAYS.map((d) => [d.value, null])
        );
        data.forEach((rule) => {
          map[rule.dayOfWeek] = rule;
        });
        setSchedule(map);
      });
  }, []);

  function toggleDay(day: number) {
    setSchedule((prev) => ({
      ...prev,
      [day]: prev[day] ? null : { dayOfWeek: day, ...DEFAULT_HOURS },
    }));
  }

  function updateTime(
    day: number,
    field: "startTime" | "endTime",
    value: string
  ) {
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

  return (
    <Card>
      <CardHeader>
        <CardTitle>Mes disponibilités</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {DAYS.map(({ value, label }) => {
          const rule = schedule[value];
          const active = !!rule;

          return (
            <div key={value} className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => toggleDay(value)}
                className={`w-24 shrink-0 text-sm py-1.5 px-2 rounded-md border transition-colors ${
                  active
                    ? "bg-foreground text-background border-foreground"
                    : "text-muted-foreground border-border"
                }`}
              >
                {label}
              </button>

              {active ? (
                <div className="flex items-center gap-2 flex-1">
                  <Input
                    type="time"
                    value={rule.startTime}
                    onChange={(e) =>
                      updateTime(value, "startTime", e.target.value)
                    }
                    className="w-32"
                  />
                  <span className="text-muted-foreground text-sm">→</span>
                  <Input
                    type="time"
                    value={rule.endTime}
                    onChange={(e) =>
                      updateTime(value, "endTime", e.target.value)
                    }
                    className="w-32"
                  />
                </div>
              ) : (
                <span className="text-sm text-muted-foreground">Fermé</span>
              )}
            </div>
          );
        })}

        {saved && (
          <p className="text-sm text-green-600">
            Disponibilités enregistrées ✓
          </p>
        )}

        <Button onClick={handleSave} className="w-full mt-2" disabled={loading}>
          {loading ? "..." : "Enregistrer"}
        </Button>
      </CardContent>
    </Card>
  );
}