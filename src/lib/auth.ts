import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

export { hashPassword, verifyPassword } from "@/lib/password";

const SESSION_COOKIE = "lc_session";
const SESSION_DAYS = 7;

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s) throw new Error("AUTH_SECRET is not set");
  return s;
}

// ---- signed tokens (payload.signature) ----

export function signToken(payload: object) {
  return sign(payload);
}

function sign(payload: object) {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = createHmac("sha256", secret()).update(data).digest("base64url");
  return `${data}.${sig}`;
}

export function verifyToken<T>(token: string | undefined): T | null {
  if (!token) return null;
  const [data, sig] = token.split(".");
  if (!data || !sig) return null;
  const expected = createHmac("sha256", secret()).update(data).digest("base64url");
  if (sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  const payload = JSON.parse(Buffer.from(data, "base64url").toString()) as T & { exp?: number };
  if (payload.exp && payload.exp < Date.now()) return null;
  return payload;
}

// ---- admin session ----

export async function createSession(userId: string) {
  const token = sign({ uid: userId, exp: Date.now() + SESSION_DAYS * 86400_000 });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_DAYS * 86400,
    path: "/",
  });
}

export async function destroySession() {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function getAdmin() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const payload = verifyToken<{ uid: string }>(token);
  if (!payload) return null;
  return prisma.user.findUnique({ where: { id: payload.uid } });
}

export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/login");
  return admin;
}

// ---- password reset tokens ----

// binding a fragment of the current hash makes the token single-use:
// once the password changes, every outstanding token stops verifying
function hashFingerprint(passwordHash: string | null) {
  return createHmac("sha256", secret())
    .update(passwordHash ?? "none")
    .digest("base64url")
    .slice(0, 12);
}

export function signResetToken(user: { id: string; passwordHash: string | null }) {
  return sign({ uid: user.id, purpose: "reset", fp: hashFingerprint(user.passwordHash), exp: Date.now() + 3600_000 });
}

export async function verifyResetToken(token: string | undefined) {
  const payload = verifyToken<{ uid: string; purpose: string; fp: string }>(token);
  if (!payload || payload.purpose !== "reset") return null;
  const user = await prisma.user.findUnique({ where: { id: payload.uid } });
  if (!user || hashFingerprint(user.passwordHash) !== payload.fp) return null;
  return user;
}

// ---- request origin (email links, OAuth redirect URIs) ----

export async function appUrl() {
  const h = await headers();
  const proto = h.get("x-forwarded-proto") ?? "http";
  return `${proto}://${h.get("host")}`;
}

// ---- ownership: with open registration, organizers only manage their own events ----
// Uses tenantId (= admin.id) for all tenant-owned entities.

export async function ownsTournament(tournamentId: string) {
  const admin = await requireAdmin();
  const tournament = await prisma.tournament.findUnique({ where: { id: tournamentId } });
  if (!tournament || tournament.tenantId !== admin.id) return null;
  return { admin, tournament };
}

export async function ownsTeam(teamId: string) {
  const admin = await requireAdmin();
  const team = await prisma.team.findUnique({ where: { id: teamId } });
  if (!team || team.tenantId !== admin.id) return null;
  return { admin, team };
}

export async function ownsPlayer(playerId: string) {
  const admin = await requireAdmin();
  const player = await prisma.player.findUnique({ where: { id: playerId } });
  if (!player || player.tenantId !== admin.id) return null;
  return { admin, player };
}
