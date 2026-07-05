"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import {
  createSession,
  destroySession,
  signTournamentAccess,
  tournamentAccessCookie,
  verifyPassword,
} from "@/lib/auth";
import { s, type ActionState } from "@/lib/form";

export async function login(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = s(formData, "email").toLowerCase();
  const password = s(formData, "password");
  if (!email || !password) return { error: "Email and password are required." };

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return { error: "Invalid email or password." };
  }
  await createSession(user.id);
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}

// private tournament viewer unlock (no account needed)
export async function unlockTournament(slug: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const tournament = await prisma.tournament.findUnique({ where: { slug } });
  if (!tournament) return { error: "Tournament not found." };
  if (!tournament.passwordHash || !verifyPassword(s(formData, "password"), tournament.passwordHash)) {
    return { error: "Wrong password." };
  }
  (await cookies()).set(tournamentAccessCookie(slug), signTournamentAccess(slug), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 30 * 86400,
    path: `/t/${slug}`,
  });
  return { ok: true };
}
