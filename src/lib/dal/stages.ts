import "server-only";
import { prisma } from "@/lib/prisma";

export async function getStage(id: string, tenantId: string) {
  const stage = await prisma.stage.findUnique({ where: { id }, include: { tournament: true } });
  if (!stage || stage.tournament.tenantId !== tenantId) return null;
  return stage;
}

export async function updateStageSettings(id: string, tenantId: string, settings: Record<string, number>) {
  const stage = await prisma.stage.findUnique({ where: { id }, include: { tournament: true } });
  if (!stage || stage.tournament.tenantId !== tenantId) return null;
  const current = (stage.settings ?? {}) as Record<string, number>;
  const merged = { ...current, ...settings };
  return prisma.stage.update({ where: { id }, data: { settings: merged }, include: { tournament: true } });
}

export async function clearStageMatches(id: string, tenantId: string) {
  const stage = await prisma.stage.findUnique({ where: { id }, include: { tournament: true } });
  if (!stage || stage.tournament.tenantId !== tenantId) return false;
  await prisma.match.deleteMany({ where: { stageId: id } });
  await prisma.group.deleteMany({ where: { stageId: id } });
  return { tournamentId: stage.tournamentId, slug: stage.tournament.slug };
}
