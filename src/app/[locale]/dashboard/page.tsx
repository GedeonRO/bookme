import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function DashboardPage() {
  const session = await auth();

  const user = await prisma.user.findUnique({
    where: { id: session!.user.id },
    select: { name: true, slug: true },
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Bonjour, {user?.name} 👋</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Votre lien :{" "}
          <span className="font-mono text-foreground">
            bookme.app/{user?.slug}
          </span>
        </p>
      </div>

      <div className="rounded-lg border p-8 text-center text-muted-foreground text-sm">
        Aucun rendez-vous pour l&apos;instant.
      </div>
    </div>
  );
}