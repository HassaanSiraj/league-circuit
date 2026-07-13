"use server";

import { requireAdmin } from "@/lib/auth";
import { revalidateTournament } from "@/lib/revalidate";
import { addLobbyToStage, generateForStage, generateKnockoutFromGroups, generateNextSwissRound } from "@/lib/generate";
import type { ActionState } from "@/lib/form";
import { getStage, updateStageSettings as dalUpdateSettings, clearStageMatches as dalClear } from "@/lib/dal/stages";

export async function generateStageMatches(stageId: string): Promise<ActionState> {
  const admin = await requireAdmin();
  const stage = await getStage(stageId, admin.id);
  if (!stage) return { error: "Not your tournament." };
  const result = await generateForStage(stageId);
  if ("error" in result) return result;
  revalidateTournament(stage.tournamentId, stage.tournament.slug);
  return { ok: true };
}

export async function addLobby(stageId: string): Promise<ActionState> {
  const admin = await requireAdmin();
  const stage = await getStage(stageId, admin.id);
  if (!stage) return { error: "Not your tournament." };
  const result = await addLobbyToStage(stageId);
  if ("error" in result) return result;
  revalidateTournament(stage.tournamentId, stage.tournament.slug);
  return { ok: true };
}

export async function nextSwissRound(stageId: string): Promise<ActionState> {
  const admin = await requireAdmin();
  const stage = await getStage(stageId, admin.id);
  if (!stage) return { error: "Not your tournament." };
  const result = await generateNextSwissRound(stageId);
  if ("error" in result) return result;
  revalidateTournament(stage.tournamentId, stage.tournament.slug);
  return { ok: true };
}

export async function buildKnockoutFromGroups(groupStageId: string, knockoutStageId: string): Promise<ActionState> {
  const admin = await requireAdmin();
  const groups = await getStage(groupStageId, admin.id);
  const knockout = await getStage(knockoutStageId, admin.id);
  if (!groups || !knockout || groups.tournamentId !== knockout.tournamentId) {
    return { error: "Not your tournament." };
  }
  const result = await generateKnockoutFromGroups(groupStageId, knockoutStageId);
  if ("error" in result) return result;
  revalidateTournament(knockout.tournamentId, knockout.tournament.slug);
  return { ok: true };
}

export async function clearStageMatches(stageId: string): Promise<ActionState> {
  const admin = await requireAdmin();
  const result = await dalClear(stageId, admin.id);
  if (!result) return { error: "Not your tournament." };
  revalidateTournament(result.tournamentId, result.slug);
  return { ok: true };
}

export async function updateStageSettings(
  stageId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const admin = await requireAdmin();
  const settings: Record<string, number> = {};
  for (const key of ["bestOf", "groups", "qualify", "rounds", "lobbies"]) {
    const v = formData.get(key);
    if (typeof v === "string" && v.trim()) settings[key] = Number(v);
  }
  const stage = await dalUpdateSettings(stageId, admin.id, settings);
  if (!stage) return { error: "Not your tournament." };
  revalidateTournament(stage.tournamentId, stage.tournament.slug);
  return { ok: true };
}
