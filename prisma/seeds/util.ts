// Seeds use DIRECT_URL (bypasses pgbouncer) — must be set before importing this file.
// pmgo2026s1.ts sets process.env.DATABASE_URL = DIRECT_URL at the top.
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client";
import { hashPassword } from "../../src/lib/password";

// Build the client lazily so it reads DATABASE_URL after dotenv + env override
// have both executed. Called once and cached.
let _prisma: PrismaClient | undefined;
export function getPrisma() {
  if (!_prisma) {
    _prisma = new PrismaClient({
      adapter: new PrismaPg({
        connectionString: process.env.DATABASE_URL,
      }),
    });
  }
  return _prisma;
}

// Convenience proxy: usage identical to `prisma.xxx` but initialised lazily
export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    return (getPrisma() as never)[prop];
  },
});

// deterministic PRNG so re-running a seed produces the same story
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickInt(rand: () => number, min: number, max: number) {
  return min + Math.floor(rand() * (max - min + 1));
}

export async function ensureAdmin() {
  const email = process.env.ADMIN_EMAIL ?? "admin@leaguecircuit.com";
  return prisma.user.upsert({
    where: { email },
    update: {},
    create: { email, name: "Jango", passwordHash: hashPassword(process.env.ADMIN_PASSWORD ?? "Test123@") },
  });
}

// seeds are one-shot stories; re-running would duplicate them
export async function alreadySeeded(slug: string) {
  const existing = await prisma.tournament.findUnique({ where: { slug } });
  if (existing) console.log(`"${slug}" already exists - skipping (delete the tournament to re-seed).`);
  return !!existing;
}

export async function disconnectPrisma() {
  await _prisma?.$disconnect();
}
