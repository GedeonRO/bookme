import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AgendaView, type AppointmentItem } from "@/components/dashboard/AgendaView";

export default async function DashboardPage() {
  const session = await auth();

  const user = await prisma.user.findUnique({
    where: { id: session!.user.id },
    select: { name: true, slug: true },
  });

  const raw = await prisma.appointment.findMany({
    where: { userId: session!.user.id },
    include: {
      service: {
        select: { name: true, durationMin: true, price: true },
      },
    },
    orderBy: { startAt: "asc" },
  });

  // Serialize dates to strings for the client component
  const appointments: AppointmentItem[] = raw.map((a) => ({
    id: a.id,
    clientName: a.clientName,
    clientPhone: a.clientPhone,
    startAt: a.startAt.toISOString(),
    endAt: a.endAt.toISOString(),
    status: a.status,
    notes: a.notes,
    serviceId: a.serviceId,
    service: {
      name: a.service.name,
      durationMin: a.service.durationMin,
      price: a.service.price,
    },
  }));

  return (
    <AgendaView
      initialAppointments={appointments}
      userName={user?.name ?? ""}
      slug={user?.slug ?? ""}
    />
  );
}
