"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { CardSkeleton } from "@/components/ui/skeleton";

type ProfileForm = {
  name: string;
  slug: string;
  phone: string;
  bio: string;
  category: string;
};

const CATEGORIES = ["Coiffure", "Nail art", "Barbier", "Maquillage", "Massage", "Autre"];

const inputClass =
  "w-full h-10 rounded-xl border border-gray-200 bg-white px-3.5 text-sm outline-none transition-colors placeholder:text-gray-400 focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/20";
const labelClass = "text-sm font-medium text-gray-700";

export default function ProfilePage() {
  const [form, setForm] = useState<ProfileForm>({
    name: "", slug: "", phone: "", bio: "", category: "",
  });
  const [initialLoad, setInitialLoad] = useState(true);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((data) => {
        setForm({
          name: data.name ?? "",
          slug: data.slug ?? "",
          phone: data.phone ?? "",
          bio: data.bio ?? "",
          category: data.category ?? "",
        });
        setInitialLoad(false);
      });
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

  if (initialLoad) return <CardSkeleton rows={5} />;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100">
        <h2 className="font-semibold text-gray-900">Mon profil</h2>
        <p className="text-sm text-gray-400 mt-0.5">
          Ces informations apparaissent sur votre page de réservation.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="px-5 py-5 space-y-4">
        <div className="space-y-1.5">
          <label className={labelClass}>Nom affiché</label>
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Amina Nails"
            required
            className={inputClass}
          />
          {errors.name && <p className="text-xs text-red-500">{errors.name[0]}</p>}
        </div>

        <div className="space-y-1.5">
          <label className={labelClass}>Lien de réservation</label>
          <div className="flex items-center h-10 rounded-xl border border-gray-200 overflow-hidden focus-within:border-indigo-500 focus-within:ring-3 focus-within:ring-indigo-500/20 transition-colors">
            <span className="pl-3.5 pr-2 text-sm text-gray-400 shrink-0 select-none">
              bookme.app/
            </span>
            <input
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase() })}
              className="flex-1 h-full bg-transparent pr-3.5 text-sm outline-none placeholder:text-gray-400"
              placeholder="amina-nails"
            />
          </div>
          {errors.slug && <p className="text-xs text-red-500">{errors.slug[0]}</p>}
        </div>

        <div className="space-y-1.5">
          <label className={labelClass}>Numéro WhatsApp</label>
          <input
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+228 90 00 00 00"
            className={inputClass}
          />
          {errors.phone && <p className="text-xs text-red-500">{errors.phone[0]}</p>}
        </div>

        <div className="space-y-1.5">
          <label className={labelClass}>Catégorie</label>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full h-10 rounded-xl border border-gray-200 bg-white px-3.5 text-sm outline-none transition-colors focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/20"
          >
            <option value="">Choisir…</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className={labelClass}>Description courte</label>
          <textarea
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            rows={3}
            maxLength={300}
            placeholder="Ex : Nail artist professionnelle à Lomé…"
            className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm outline-none transition-colors placeholder:text-gray-400 focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/20 resize-none"
          />
          <p className="text-xs text-gray-400 text-right">{form.bio.length}/300</p>
        </div>

        <div className="pt-1 flex items-center gap-3">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 h-10 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold rounded-xl text-sm transition-colors"
          >
            {loading ? <Loader2 className="size-4 animate-spin" /> : "Enregistrer"}
          </button>

          {saved && (
            <span className="flex items-center gap-1.5 text-sm text-green-600 font-medium whitespace-nowrap">
              <CheckCircle2 className="size-4" /> Enregistré
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
