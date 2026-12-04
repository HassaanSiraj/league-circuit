"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/slug";
import { isUniqueError, num, opt, s, type ActionState } from "@/lib/form";
import type { GameKind } from "@/generated/prisma/client";
import { createGame as dalCreate, updateGame as dalUpdate, deleteGame as dalDelete } from "@/lib/dal/games";

export async function saveGame(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = opt(formData, "id");
  const name = s(formData, "name");
  if (!name) return { error: "Name is required." };
  const kind = s(formData, "kind") as GameKind;

  let defaultPointsConfig: object | undefined;
  const raw = s(formData, "defaultPointsConfig");
  if (raw) {
    try {
      defaultPointsConfig = JSON.parse(raw);
    } catch {
      return { error: "Points config must be valid JSON." };
    }
  }

  const data = {
    name,
    kind,
    teamSize: num(formData, "teamSize"),
    iconUrl: opt(formData, "iconUrl"),
    defaultPointsConfig,
  };
  try {
    if (id) await dalUpdate(id, data);
    else await dalCreate({ ...data, slug: slugify(name) });
  } catch (e) {
    if (isUniqueError(e)) return { error: "A game with that name already exists." };
    throw e;
  }
  revalidatePath("/admin/games");
  return { ok: true };
}

export async function deleteGame(id: string) {
  await requireAdmin();
  await dalDelete(id);
  revalidatePath("/admin/games");
}
