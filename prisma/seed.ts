import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, GameKind } from "../src/generated/prisma/client";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DIRECT_URL ?? process.env.DATABASE_URL }),
});

const BR_POINTS = { placementPoints: [10, 6, 5, 4, 3, 2, 1, 1, 0, 0], killPoints: 1 };

const GAMES: { name: string; slug: string; kind: GameKind; teamSize: number | null; defaultPointsConfig?: object }[] = [
  { name: "PUBG", slug: "pubg", kind: "BATTLE_ROYALE", teamSize: 4, defaultPointsConfig: BR_POINTS },
  { name: "PUBG Mobile", slug: "pubg-mobile", kind: "BATTLE_ROYALE", teamSize: 4, defaultPointsConfig: BR_POINTS },
  { name: "Fortnite", slug: "fortnite", kind: "BATTLE_ROYALE", teamSize: 2, defaultPointsConfig: BR_POINTS },
  { name: "Counter-Strike 2", slug: "cs2", kind: "HEAD_TO_HEAD", teamSize: 5 },
  { name: "Valorant", slug: "valorant", kind: "HEAD_TO_HEAD", teamSize: 5 },
  { name: "Dota 2", slug: "dota-2", kind: "HEAD_TO_HEAD", teamSize: 5 },
  { name: "Call of Duty", slug: "cod", kind: "HEAD_TO_HEAD", teamSize: 4 },
  { name: "FIFA / EA FC", slug: "ea-fc", kind: "HEAD_TO_HEAD", teamSize: 1 },
  { name: "Tekken", slug: "tekken", kind: "HEAD_TO_HEAD", teamSize: 1 },
  { name: "Rocket League", slug: "rocket-league", kind: "HEAD_TO_HEAD", teamSize: 3 },
  { name: "Mobile Legends", slug: "mlbb", kind: "HEAD_TO_HEAD", teamSize: 5 },
  { name: "Free Fire", slug: "free-fire", kind: "BATTLE_ROYALE", teamSize: 4, defaultPointsConfig: BR_POINTS },
];

async function main() {
  const email = process.env.ADMIN_EMAIL ?? "[EMAIL_ADDRESS]";
  const password = process.env.ADMIN_PASSWORD ?? "Test123@";
  await prisma.user.upsert({
    where: { email },
    update: {},
    create: { email, name: "Jango", passwordHash: hashPassword(password) },
  });
  console.log(`Admin: ${email}${process.env.ADMIN_PASSWORD ? "" : ` / ${password}  <-- change this!`}`);

  for (const g of GAMES) {
    await prisma.game.upsert({ where: { slug: g.slug }, update: {}, create: g });
  }
  console.log(`Seeded ${GAMES.length} games.`);
}

main().finally(() => prisma.$disconnect());
