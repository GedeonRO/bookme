"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Clock, Banknote, Users, Loader2 } from "lucide-react";
import { ListSkeleton } from "@/components/ui/skeleton";

type Service = {
  id: string;
  name: string;
  durationMin: number;
  price: number | null;
  capacity: number;
  isActive: boolean;
};

const EMPTY_FORM = { name: "", durationMin: 45, price: "", capacity: 1 };

const inputClass =
  "w-full h-10 rounded-xl border border-gray-200 bg-white px-3.5 text-sm outline-none transition-colors placeholder:text-gray-400 focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/20";
const labelClass = "text-sm font-medium text-gray-700";

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [initialLoad, setInitialLoad] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadServices(); }, []);

  async function loadServices() {
    const res = await fetch("/api/services");
    const data: Service[] = await res.json();
    setServices(data.filter((s) => s.isActive));
    setInitialLoad(false);
  }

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
      await loadServices();
    }
    setLoading(false);
  }

  async function handleDelete(id: string) {
    await fetch(`/api/services/${id}`, { method: "DELETE" });
    await loadServices();
  }

  if (initialLoad) {
    return (
      <div className="space-y-6">
        <ListSkeleton rows={3} />
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 h-14" />
          <div className="px-5 py-5 space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-10 animate-pulse rounded-xl bg-gray-100" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* List */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Mes services</h2>
        </div>

        {services.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-gray-400">
            Aucun service ajouté.
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {services.map((s) => (
              <li key={s.id} className="flex items-center justify-between px-5 py-3.5">
                <div>
                  <p className="text-sm font-medium text-gray-900">{s.name}</p>
                  <div className="flex items-center gap-3 mt-0.5 text-xs text-gray-400">
                    <span className="flex items-center gap-1">
                      <Clock className="size-3" />{s.durationMin} min
                    </span>
                    {s.price ? (
                      <span className="flex items-center gap-1">
                        <Banknote className="size-3" />{s.price.toLocaleString("fr-FR")} FCFA
                      </span>
                    ) : null}
                    {s.capacity > 1 ? (
                      <span className="flex items-center gap-1">
                        <Users className="size-3" />{s.capacity} places
                      </span>
                    ) : null}
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(s.id)}
                  className="size-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Add form */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Ajouter un service</h2>
        </div>

        <form onSubmit={handleAdd} className="px-5 py-5 space-y-4">
          <div className="space-y-1.5">
            <label className={labelClass}>Nom du service</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Ex : Pose gel complète"
              required
              className={inputClass}
            />
            {errors.name && <p className="text-xs text-red-500">{errors.name[0]}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className={labelClass}>Durée (min)</label>
              <input
                type="number"
                min={5}
                value={form.durationMin}
                onChange={(e) => setForm({ ...form, durationMin: Number(e.target.value) })}
                required
                className={inputClass}
              />
            </div>
            <div className="space-y-1.5">
              <label className={labelClass}>Prix (optionnel)</label>
              <input
                type="number"
                min={0}
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="FCFA"
                className={inputClass}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className={labelClass}>Places simultanées</label>
            <input
              type="number"
              min={1}
              max={50}
              value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })}
              className={inputClass}
            />
            <p className="text-xs text-gray-400">1 = solo · Plus si vous avez plusieurs postes</p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-10 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold rounded-xl text-sm transition-colors"
          >
            {loading ? <Loader2 className="size-4 animate-spin" /> : <><Plus className="size-4" /> Ajouter le service</>}
          </button>
        </form>
      </div>
    </div>
  );
}
