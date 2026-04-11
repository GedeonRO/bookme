import { prisma } from "@/lib/prisma";
import type { ServiceInput } from "@/lib/validators";

// ─── Errors ──────────────────────────────────────────────────────────────────

export class NotFoundError extends Error {
  constructor() {
    super("Not found");
  }
}

// ─── Service functions ───────────────────────────────────────────────────────

export async function listServices(userId: string) {
  return prisma.service.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
  });
}

export async function createService(userId: string, data: ServiceInput) {
  return prisma.service.create({
    data: { ...data, userId },
  });
}

export async function updateService(
  userId: string,
  id: string,
  data: Partial<ServiceInput>
) {
  const service = await prisma.service.findFirst({ where: { id, userId } });
  if (!service) throw new NotFoundError();

  return prisma.service.update({ where: { id }, data });
}

export async function deleteService(userId: string, id: string) {
  const service = await prisma.service.findFirst({ where: { id, userId } });
  if (!service) throw new NotFoundError();

  // Soft delete — keeps historical appointment data intact
  await prisma.service.update({ where: { id }, data: { isActive: false } });
}
