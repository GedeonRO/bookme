import { prisma } from "@/lib/prisma";
import type { AvailabilityRuleInput } from "@/lib/validators";

export async function getAvailability(userId: string) {
  return prisma.availability.findMany({
    where: { userId },
    orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
  });
}

export async function setAvailability(
  userId: string,
  rules: AvailabilityRuleInput[]
) {
  // Replace entire schedule atomically
  await prisma.$transaction([
    prisma.availability.deleteMany({ where: { userId } }),
    prisma.availability.createMany({
      data: rules.map((rule) => ({ ...rule, userId })),
    }),
  ]);
}
