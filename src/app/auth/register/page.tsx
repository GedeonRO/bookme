"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  CalendarCheck,
  ArrowRight,
  Loader2,
  CheckCircle2,
} from "lucide-react";

const FEATURES = [
  "Page de réservation prête en 2 minutes",
  "Notifications WhatsApp automatiques",
  "Zéro double réservation garanti",
];

export default function RegisterPage() {
  const router = useRouter();

  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    setServerError("");

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok) {
        if (typeof data.error === "object") setErrors(data.error);
        else setServerError(data.error ?? "Une erreur est survenue.");
        setLoading(false);
        return;
      }

      router.push("/auth/login?registered=1");
    } catch {
      setServerError("Impossible de contacter le serveur.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex">

      {/* ── Left brand panel ── */}
      <div className="hidden lg:flex w-[480px] xl:w-[520px] shrink-0 flex-col justify-between p-12 bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-700 relative overflow-hidden">
        <div className="absolute -top-32 -right-32 size-[500px] rounded-full bg-white/5" />
        <div className="absolute -bottom-24 -left-24 size-80 rounded-full bg-white/5" />

        {/* Logo */}
        <div className="relative flex items-center gap-3">
          <div className="size-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
            <CalendarCheck className="size-5 text-white" />
          </div>
          <span className="text-white font-bold text-xl tracking-tight">BookMe</span>
        </div>

        {/* Headline + features */}
        <div className="relative space-y-8">
          <div>
            <h2 className="text-4xl font-extrabold text-white leading-[1.15] mb-3">
              Rejoignez des centaines<br />de pros.
            </h2>
            <p className="text-indigo-200 text-lg leading-relaxed">
              Créez votre espace gratuit et recevez vos premiers RDV aujourd&apos;hui.
            </p>
          </div>

          <ul className="space-y-3">
            {FEATURES.map((f) => (
              <li key={f} className="flex items-center gap-3">
                <div className="size-5 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="size-3 text-white" />
                </div>
                <span className="text-white/90 text-sm">{f}</span>
              </li>
            ))}
          </ul>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4">
            {[
              { value: "500+", label: "Pros actifs" },
              { value: "12k+", label: "RDV gérés" },
              { value: "2 min", label: "Pour démarrer" },
              { value: "100%", label: "Gratuit" },
            ].map((s) => (
              <div key={s.label} className="bg-white/10 rounded-xl p-3.5">
                <p className="text-white font-extrabold text-xl">{s.value}</p>
                <p className="text-indigo-200 text-xs mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom note */}
        <p className="relative text-indigo-300 text-xs">
          Aucune carte bancaire requise · Annulable à tout moment
        </p>
      </div>

      {/* ── Right form panel ── */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 bg-gray-50">
        <div className="w-full max-w-sm">

          {/* Mobile logo */}
          <div className="flex items-center justify-center gap-2.5 mb-8 lg:hidden">
            <div className="size-9 rounded-xl bg-indigo-600 flex items-center justify-center">
              <CalendarCheck className="size-5 text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight text-gray-900">BookMe</span>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-gray-900">Créer un compte</h1>
              <p className="text-sm text-gray-500 mt-1">Gratuit · Prêt en 2 minutes.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="name" className="text-sm font-medium text-gray-700">Nom</label>
                <input
                  id="name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Amina Nails"
                  required
                  className="w-full h-11 rounded-xl border border-gray-200 bg-gray-50 px-3.5 text-sm outline-none transition-colors placeholder:text-gray-400 focus:border-indigo-500 focus:bg-white focus:ring-3 focus:ring-indigo-500/20"
                />
                {errors.name && <p className="text-xs text-red-500">{errors.name[0]}</p>}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="email" className="text-sm font-medium text-gray-700">Email</label>
                <input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="amina@example.com"
                  required
                  className="w-full h-11 rounded-xl border border-gray-200 bg-gray-50 px-3.5 text-sm outline-none transition-colors placeholder:text-gray-400 focus:border-indigo-500 focus:bg-white focus:ring-3 focus:ring-indigo-500/20"
                />
                {errors.email && <p className="text-xs text-red-500">{errors.email[0]}</p>}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="password" className="text-sm font-medium text-gray-700">Mot de passe</label>
                <input
                  id="password"
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  required
                  className="w-full h-11 rounded-xl border border-gray-200 bg-gray-50 px-3.5 text-sm outline-none transition-colors placeholder:text-gray-400 focus:border-indigo-500 focus:bg-white focus:ring-3 focus:ring-indigo-500/20"
                />
                {errors.password && <p className="text-xs text-red-500">{errors.password[0]}</p>}
              </div>

              {serverError && (
                <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-3.5 py-2.5">
                  {serverError}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold rounded-xl text-sm transition-colors"
              >
                {loading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <>Créer mon compte <ArrowRight className="size-4" /></>
                )}
              </button>
            </form>
          </div>

          <p className="text-sm text-center text-gray-500 mt-5">
            Déjà un compte ?{" "}
            <Link href="/auth/login" className="font-semibold text-indigo-600 hover:text-indigo-700">
              Se connecter
            </Link>
          </p>
        </div>
      </div>

    </div>
  );
}
