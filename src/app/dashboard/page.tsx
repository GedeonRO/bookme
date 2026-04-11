import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CalendarDays, ExternalLink } from "lucide-react";

export default async function DashboardPage() {
  const session = await auth();

  const user = await prisma.user.findUnique({
    where: { id: session!.user.id },
    select: { name: true, slug: true },
  });

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-xl font-bold text-gray-900">
          Bonjour, {user?.name} 👋
        </h1>
        <div className="mt-2 flex items-center gap-2">
          <span className="text-sm text-gray-500">Votre lien de réservation :</span>
          <a
            href={`/${user?.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
          >
            bookme.app/{user?.slug}
            <ExternalLink className="size-3.5" />
          </a>
        </div>
      </div>

      {/* Empty state */}
      <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50 p-12 flex flex-col items-center text-center">
        <div className="size-12 rounded-2xl bg-indigo-50 flex items-center justify-center mb-4">
          <CalendarDays className="size-6 text-indigo-400" />
        </div>
        <p className="font-medium text-gray-700">Aucun rendez-vous pour l&apos;instant</p>
        <p className="text-sm text-gray-400 mt-1">
          Partagez votre lien pour recevoir vos premières réservations.
        </p>
      </div>
    </div>
  );
}
