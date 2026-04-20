"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Loader2, Camera } from "lucide-react";
import { CardSkeleton } from "@/components/ui/skeleton";
import Image from "next/image";

type ProfileForm = {
  name: string;
  slug: string;
  phone: string;
  bio: string;
  category: string;
  photoUrl: string;
};

const CATEGORIES = ["Coiffure", "Nail art", "Barbier", "Maquillage", "Massage", "Autre"];

const inputClass =
  "w-full h-10 rounded-xl border border-gray-200 bg-white px-3.5 text-sm outline-none transition-colors placeholder:text-gray-400 focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/20";
const labelClass = "text-sm font-medium text-gray-700";

export default function ProfilePage() {
  const [form, setForm] = useState<ProfileForm>({
    name: "", slug: "", phone: "", bio: "", category: "", photoUrl: "",
  });
  const [initialLoad, setInitialLoad] = useState(true);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [saved, setSaved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
          photoUrl: data.photoUrl ?? "",
        });
        setInitialLoad(false);
      });
  }, []);

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (data.url) setForm((f) => ({ ...f, photoUrl: data.url }));
    setUploadingPhoto(false);
  }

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
        {/* Photo upload */}
        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
            <div className="size-20 rounded-2xl bg-indigo-50 overflow-hidden">
              {form.photoUrl ? (
                <Image
                  src={form.photoUrl}
                  alt="Photo de profil"
                  width={80}
                  height={80}
                  className="object-cover w-full h-full"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-indigo-300">
                  <Camera className="size-8" />
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingPhoto}
              className="absolute -bottom-1.5 -right-1.5 size-7 rounded-full bg-indigo-600 hover:bg-indigo-700 flex items-center justify-center text-white shadow-sm transition-colors disabled:opacity-60"
            >
              {uploadingPhoto ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Camera className="size-3.5" />
              )}
            </button>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">Photo de profil</p>
            <p className="text-xs text-gray-400 mt-0.5">JPG, PNG · max 5 Mo</p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingPhoto}
              className="mt-1.5 text-xs text-indigo-600 hover:text-indigo-700 font-medium transition-colors disabled:opacity-60"
            >
              {uploadingPhoto ? "Envoi en cours…" : "Changer la photo"}
            </button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handlePhotoUpload}
          />
        </div>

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
