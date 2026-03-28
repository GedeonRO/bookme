"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type Service = {
  id: string;
  name: string;
  durationMin: number;
  price: number | null;
  capacity: number;
  isActive: boolean;
};

const EMPTY_FORM = { name: "", durationMin: 45, price: "", capacity: 1 };

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(false);

  async function loadServices() {
    const res = await fetch("/api/services");
    const data = await res.json();
    setServices(data.filter((s: Service) => s.isActive));
  }

  useEffect(() => {
    loadServices();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    const res = await fetch("/api/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        durationMin: Number(form.durationMin),
        capacity: Number(form.capacity),
        price: form.price !== "" ? Number(form.price) : undefined,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      setErrors(data.error ?? {});
    } else {
      setForm(EMPTY_FORM);
      loadServices();
    }
    setLoading(false);
  }

  async function handleDelete(id: string) {
    await fetch(`/api/services/${id}`, { method: "DELETE" });
    loadServices();
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Mes services</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {services.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Aucun service ajouté.
            </p>
          )}
          {services.map((s) => (
            <div
              key={s.id}
              className="flex items-center justify-between py-2 border-b last:border-0"
            >
              <div>
                <p className="text-sm font-medium">{s.name}</p>
                <p className="text-xs text-muted-foreground">
                  {s.durationMin} min
                  {s.price ? ` · ${s.price} FCFA` : ""}
                  {s.capacity > 1 ? ` · ${s.capacity} places` : ""}
                </p>
              </div>
              <button
                onClick={() => handleDelete(s.id)}
                className="text-xs text-destructive hover:underline"
              >
                Supprimer
              </button>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Ajouter un service</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="space-y-3">
            <div className="space-y-1">
              <Label>Nom du service</Label>
              <Input
                value={form.name}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="Ex: Pose gel complète"
                required
              />
              {errors.name && (
                <p className="text-xs text-destructive">{errors.name[0]}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Durée (minutes)</Label>
                <Input
                  type="number"
                  min={5}
                  value={form.durationMin}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setForm({ ...form, durationMin: Number(e.target.value) })
                  }
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>Prix (optionnel)</Label>
                <Input
                  type="number"
                  min={0}
                  value={form.price}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setForm({ ...form, price: e.target.value })
                  }
                  placeholder="FCFA"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label>Places simultanées</Label>
              <Input
                type="number"
                min={1}
                max={50}
                value={form.capacity}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setForm({ ...form, capacity: Number(e.target.value) })
                }
              />
              <p className="text-xs text-muted-foreground">
                1 = solo · Plus si vous avez plusieurs postes
              </p>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "..." : "Ajouter"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}