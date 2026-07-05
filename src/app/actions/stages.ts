"use server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { revalidateTournament } from "@/lib/revalidate";
import { addLobbyToStage, generateForStage, generateKnockoutFromGroups, generateNextSwissRound } from "@/lib/generate";
import type { ActionState } from "@/lib/form";

// resolves the stage AND verifies the caller owns its tournament
async function ownedStage(stageId: string) {
  const admin = await requireAdmin();
  const stage = await prisma.stage.findUnique({ where: { id: stageId }, include: { tournament: true } });
  if (!stage || stage.tournament.createdById !== admin.id) return null;
  return { tournamentId: stage.tournamentId, slug: stage.tournament.slug };
}

export async function generateStageMatches(stageId: string): Promise<ActionState> {
  const owned = await ownedStage(stageId);
  if (!owned) return { error: "Not your tournament." };
  const result = await generateForStage(stageId);
  if ("error" in result) return result;
  revalidateTournament(owned.tournamentId, owned.slug);
  return { ok: true };
}

export async function addLobby(stageId: string): Promise<ActionState> {
  const owned = await ownedStage(stageId);
  if (!owned) return { error: "Not your tournament." };
  const result = await addLobbyToStage(stageId);
  if ("error" in result) return result;
  revalidateTournament(owned.tournamentId, owned.slug);
  return { ok: true };
}

export async function nextSwissRound(stageId: string): Promise<ActionState> {
  const owned = await ownedStage(stageId);
  if (!owned) return { error: "Not your tournament." };
  const result = await generateNextSwissRound(stageId);
  if ("error" in result) return result;
  revalidateTournament(owned.tournamentId, owned.slug);
  return { ok: true };
}

export async function buildKnockoutFromGroups(groupStageId: string, knockoutStageId: string): Promise<ActionState> {
  const groups = await ownedStage(groupStageId);
  const knockout = await ownedStage(knockoutStageId);
  if (!groups || !knockout || groups.tournamentId !== knockout.tournamentId) {
    return { error: "Not your tournament." };
  }
  const result = await generateKnockoutFromGroups(groupStageId, knockoutStageId);
  if ("error" in result) return result;
  revalidateTournament(knockout.tournamentId, knockout.slug);
  return { ok: true };
}

export async function clearStageMatches(stageId: string): Promise<ActionState> {
  const owned = await ownedStage(stageId);
  if (!owned) return { error: "Not your tournament." };
  await prisma.match.deleteMany({ where: { stageId } });
  await prisma.group.deleteMany({ where: { stageId } });
  revalidateTournament(owned.tournamentId, owned.slug);
  return { ok: true };
}

export async function updateStageSettings(
  stageId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const stage = await prisma.stage.findUniqueOrThrow({ where: { id: stageId }, include: { tournament: true } });
  const current = (stage.settings ?? {}) as Record<string, number>;
  for (const key of ["bestOf", "groups", "qualify", "rounds", "lobbies"]) {
    const v = formData.get(key);
    if (typeof v === "string" && v.trim()) current[key] = Number(v);
  }
  await prisma.stage.update({ where: { id: stageId }, data: { settings: current } });
  revalidateTournament(stage.tournamentId, stage.tournament.slug);
  return { ok: true };
}
