import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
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

// ---- private tournament viewer access ----

export function tournamentAccessCookie(slug: string) {
  return `lc_t_${slug}`;
}

export function signTournamentAccess(slug: string) {
  // ponytail: stays valid ~30 days even if the password changes; fine for spectators
  return sign({ t: slug, exp: Date.now() + 30 * 86400_000 });
}

export async function hasTournamentAccess(slug: string) {
  const token = (await cookies()).get(tournamentAccessCookie(slug))?.value;
  const payload = verifyToken<{ t: string }>(token);
  return payload?.t === slug;
}
