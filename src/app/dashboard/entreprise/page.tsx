"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Image as ImageIcon, Palette, Globe, Lock, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { CardSkeleton } from "@/components/ui/skeleton";

type EntrepriseData = {
  plan: "FREE" | "PRO" | "BUSINESS";
  logoUrl: string | null;
  coverUrl: string | null;
  brandColor: string | null;
  galleryUrls: string[];
};

const inputClass =
  "w-full h-10 rounded-xl border border-gray-200 bg-white px-3.5 text-sm outline-none transition-colors placeholder:text-gray-400 focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/20";
const labelClass = "text-sm font-medium text-gray-700";

function UpgradeBanner({ plan }: { plan: "FREE" | "PRO" | "BUSINESS" }) {
  if (plan !== "FREE") return null;
  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 flex items-start gap-3">
      <Lock className="size-5 text-amber-500 shrink-0 mt-0.5" />
      <div>
        <p className="text-sm font-semibold text-amber-800">Fonctionnalité Pro & Business</p>
        <p className="text-sm text-amber-700 mt-0.5">
          Passez à un plan supérieur pour personnaliser votre page de réservation avec votre logo, vos couleurs et votre galerie.
        </p>
        <button className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-amber-800 bg-amber-200 hover:bg-amber-300 px-3 py-1.5 rounded-lg transition-colors">
          Voir les plans
        </button>
      </div>
    </div>
  );
}

export default function EntreprisePage() {
  const [data, setData] = useState<EntrepriseData | null>(null);
  const [form, setForm] = useState({
    logoUrl: "",
    coverUrl: "",
    brandColor: "#6366f1",
    galleryUrls: ["", "", "", "", "", ""],
  });
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/entreprise")
      .then((r) => r.json())
      .then((d: EntrepriseData) => {
        setData(d);
        const gallery = [...(d.galleryUrls ?? [])];
        while (gallery.length < 6) gallery.push("");
        setForm({
          logoUrl:     d.logoUrl     ?? "",
          coverUrl:    d.coverUrl    ?? "",
          brandColor:  d.brandColor  ?? "#6366f1",
          galleryUrls: gallery,
        });
      });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setSaved(false);

    await fetch("/api/entreprise", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        galleryUrls: form.galleryUrls.filter(Boolean),
      }),
    });

    setSaved(true);
    setLoading(false);
  }

  if (!data) return <CardSkeleton rows={6} />;

  const locked = data.plan === "FREE";

  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Personnalisation</h1>
        <p className="text-sm text-gray-400 mt-0.5">
          Customisez votre page de réservation aux couleurs de votre entreprise.
        </p>
      </div>

      <UpgradeBanner plan={data.plan} />

      <form onSubmit={handleSave} className={cn("space-y-5", locked && "pointer-events-none opacity-50")}>

        {/* Logo */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
            <ImageIcon className="size-4 text-indigo-600" />
            <h2 className="font-semibold text-gray-900">Logo & Couverture</h2>
          </div>
          <div className="px-5 py-5 space-y-4">
            <div className="space-y-1.5">
              <label className={labelClass}>URL du logo</label>
              <input
                value={form.logoUrl}
                onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                placeholder="https://example.com/logo.png"
                className={inputClass}
              />
              {form.logoUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={form.logoUrl} alt="Logo preview" className="h-12 rounded-lg object-contain border border-gray-100 p-1 bg-gray-50" />
              )}
            </div>

            <div className="space-y-1.5">
              <label className={labelClass}>Image de couverture</label>
              <input
                value={form.coverUrl}
                onChange={(e) => setForm({ ...form, coverUrl: e.target.value })}
                placeholder="https://example.com/cover.jpg"
                className={inputClass}
              />
              {form.coverUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={form.coverUrl} alt="Cover preview" className="w-full h-28 rounded-xl object-cover border border-gray-100" />
              )}
            </div>
          </div>
        </div>

        {/* Couleur de marque */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
            <Palette className="size-4 text-indigo-600" />
            <h2 className="font-semibold text-gray-900">Couleur de marque</h2>
          </div>
          <div className="px-5 py-5">
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={form.brandColor}
                onChange={(e) => setForm({ ...form, brandColor: e.target.value })}
                className="size-10 rounded-xl border border-gray-200 cursor-pointer p-0.5 bg-white"
              />
              <input
                value={form.brandColor}
                onChange={(e) => setForm({ ...form, brandColor: e.target.value })}
                placeholder="#6366f1"
                maxLength={7}
                className="w-32 h-10 rounded-xl border border-gray-200 bg-white px-3.5 text-sm font-mono outline-none focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/20 transition-colors"
              />
              <div
                className="h-10 flex-1 rounded-xl border border-gray-100"
                style={{ backgroundColor: form.brandColor }}
              />
            </div>
            <p className="text-xs text-gray-400 mt-2">
              Cette couleur sera utilisée pour les boutons de votre page de réservation.
            </p>
          </div>
        </div>

        {/* Galerie */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
            <Plus className="size-4 text-indigo-600" />
            <h2 className="font-semibold text-gray-900">Galerie de photos</h2>
            <span className="ml-auto text-xs text-gray-400">6 photos max</span>
          </div>
          <div className="px-5 py-5 space-y-3">
            {form.galleryUrls.map((url, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-xs font-medium text-gray-400 w-5 shrink-0">{i + 1}</span>
                <input
                  value={url}
                  onChange={(e) => {
                    const g = [...form.galleryUrls];
                    g[i] = e.target.value;
                    setForm({ ...form, galleryUrls: g });
                  }}
                  placeholder={`Photo ${i + 1} — URL de l'image`}
                  className={cn(inputClass, "flex-1")}
                />
                {url && (
                  <button
                    type="button"
                    onClick={() => {
                      const g = [...form.galleryUrls];
                      g[i] = "";
                      setForm({ ...form, galleryUrls: g });
                    }}
                    className="size-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors shrink-0"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                )}
              </div>
            ))}

            {/* Preview */}
            {form.galleryUrls.some(Boolean) && (
              <div className="grid grid-cols-3 gap-2 pt-1">
                {form.galleryUrls.filter(Boolean).map((url, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={i}
                    src={url}
                    alt={`Photo ${i + 1}`}
                    className="aspect-square rounded-xl object-cover border border-gray-100"
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Domaine propre */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden opacity-60">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
            <Globe className="size-4 text-gray-400" />
            <h2 className="font-semibold text-gray-500">Domaine personnalisé</h2>
            <span className="ml-auto text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full font-medium">Bientôt</span>
          </div>
          <div className="px-5 py-4">
            <p className="text-sm text-gray-400">
              Utilisez votre propre domaine (ex: reservations.monsalon.com). Disponible prochainement pour le plan Business.
            </p>
          </div>
        </div>

        {/* Submit */}
        {!locked && (
          <div className="flex items-center gap-3">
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
        )}
      </form>
    </div>
  );
}
