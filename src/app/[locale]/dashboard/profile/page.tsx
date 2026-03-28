"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type ProfileForm = {
  name: string;
  slug: string;
  phone: string;
  bio: string;
  category: string;
};

const CATEGORIES = [
  "Coiffure",
  "Nail art",
  "Barbier",
  "Maquillage",
  "Massage",
  "Autre",
];

export default function ProfilePage() {
  const [form, setForm] = useState<ProfileForm>({
    name: "",
    slug: "",
    phone: "",
    bio: "",
    category: "",
  });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((data) =>
        setForm({
          name: data.name ?? "",
          slug: data.slug ?? "",
          phone: data.phone ?? "",
          bio: data.bio ?? "",
          category: data.category ?? "",
        })
      );
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    setSaved(false);

    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();

    if (!res.ok) {
      setErrors(data.error ?? {});
    } else {
      setSaved(true);
    }
    setLoading(false);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Mon profil</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <Label>Nom affiché</Label>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Amina Nails"
              required
            />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name[0]}</p>
            )}
          </div>

          <div className="space-y-1">
            <Label>Lien de réservation</Label>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground shrink-0">
                bookme.app/
              </span>
              <Input
                value={form.slug}
                onChange={(e) =>
                  setForm({ ...form, slug: e.target.value.toLowerCase() })
                }
              />
            </div>
            {errors.slug && (
              <p className="text-xs text-destructive">{errors.slug[0]}</p>
            )}
          </div>

          <div className="space-y-1">
            <Label>WhatsApp (avec indicatif)</Label>
            <Input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+228 90 00 00 00"
            />
            {errors.phone && (
              <p className="text-xs text-destructive">{errors.phone[0]}</p>
            )}
          </div>

          <div className="space-y-1">
            <Label>Catégorie</Label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full border rounded-md px-3 py-2 text-sm bg-background"
            >
              <option value="">Choisir…</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <Label>Description courte</Label>
            <textarea
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              rows={3}
              maxLength={300}
              className="w-full border rounded-md px-3 py-2 text-sm bg-background resize-none"
              placeholder="Ex: Nail artist professionnelle à Lomé…"
            />
            <p className="text-xs text-muted-foreground text-right">
              {form.bio.length}/300
            </p>
          </div>

          {saved && (
            <p className="text-sm text-green-600">Profil mis à jour ✓</p>
          )}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "..." : "Enregistrer"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}