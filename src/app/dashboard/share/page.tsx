"use client";

import { useState } from "react";
import { Copy, Check, Download, QrCode, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSession } from "next-auth/react";

function useSlug() {
  const { data: session } = useSession();
  const [slug, setSlug] = useState<string | null>(null);

  if (!slug && session) {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((d) => setSlug(d.slug ?? ""));
  }

  return slug;
}

export default function SharePage() {
  const slug = useSlug();
  const [copied, setCopied] = useState(false);

  const bookingUrl = slug ? `${window.location.origin}/${slug}` : "";
  const qrUrl = bookingUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=16&data=${encodeURIComponent(bookingUrl)}`
    : null;

  async function copyLink() {
    if (!bookingUrl) return;
    await navigator.clipboard.writeText(bookingUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function downloadQr() {
    if (!qrUrl) return;
    const res = await fetch(qrUrl);
    const blob = await res.blob();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `bookme-qr-${slug}.png`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <div className="space-y-6 max-w-lg">

      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-gray-900">Partager ma page</h1>
        <p className="text-sm text-gray-400 mt-0.5">
          Partagez votre lien ou imprimez votre QR code pour recevoir des réservations.
        </p>
      </div>

      {/* Lien */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
          <ExternalLink className="size-4 text-indigo-600" />
          <h2 className="font-semibold text-gray-900">Mon lien de réservation</h2>
        </div>
        <div className="px-5 py-5 space-y-3">
          <div className="flex items-center gap-2 bg-gray-50 rounded-xl border border-gray-200 px-4 py-3">
            <p className="flex-1 text-sm text-gray-700 truncate font-mono">
              {bookingUrl || "Chargement…"}
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={copyLink}
              disabled={!bookingUrl}
              className={cn(
                "flex-1 h-10 flex items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-all border",
                copied
                  ? "bg-green-50 border-green-200 text-green-700"
                  : "bg-indigo-600 border-indigo-600 text-white hover:bg-indigo-700"
              )}
            >
              {copied ? <><Check className="size-4" /> Copié !</> : <><Copy className="size-4" /> Copier le lien</>}
            </button>

            {bookingUrl && (
              <a
                href={bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-4 flex items-center justify-center gap-2 rounded-xl text-sm font-semibold border border-gray-200 text-gray-700 hover:border-indigo-300 hover:text-indigo-700 transition-colors"
              >
                <ExternalLink className="size-4" />
                Voir
              </a>
            )}
          </div>
        </div>
      </div>

      {/* QR Code */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
          <QrCode className="size-4 text-indigo-600" />
          <h2 className="font-semibold text-gray-900">QR Code</h2>
        </div>
        <div className="px-5 py-6 flex flex-col items-center gap-5">
          {qrUrl ? (
            <>
              <div className="p-3 bg-white rounded-2xl border border-gray-100 shadow-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrUrl}
                  alt="QR code de réservation"
                  width={200}
                  height={200}
                  className="rounded-xl"
                />
              </div>
              <p className="text-xs text-gray-400 text-center max-w-xs">
                Imprimez ce QR code et affichez-le dans votre salon. Vos clients scannent et réservent directement.
              </p>
              <button
                onClick={downloadQr}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold rounded-xl transition-colors"
              >
                <Download className="size-4" />
                Télécharger en PNG
              </button>
            </>
          ) : (
            <div className="size-[200px] animate-pulse bg-gray-100 rounded-2xl" />
          )}
        </div>
      </div>

      {/* Conseils */}
      <div className="bg-indigo-50 rounded-2xl border border-indigo-100 px-5 py-4 space-y-2">
        <p className="text-sm font-semibold text-indigo-800">💡 Conseils de partage</p>
        <ul className="text-sm text-indigo-700 space-y-1 list-disc list-inside">
          <li>Ajoutez le lien dans votre bio Instagram</li>
          <li>Partagez sur votre groupe WhatsApp clients</li>
          <li>Imprimez le QR code et posez-le sur votre poste de travail</li>
        </ul>
      </div>

    </div>
  );
}
