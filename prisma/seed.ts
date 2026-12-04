import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DIRECT_URL ?? process.env.DATABASE_URL }),
});

async function main() {
  const email = process.env.ADMIN_EMAIL ?? "admin@leaguecircuit.com";
  const password = process.env.ADMIN_PASSWORD ?? "Test123@";
  await prisma.user.upsert({
    where: { email },
    update: {},
    create: { email, name: "Jango", passwordHash: hashPassword(password) },
  });
  console.log(`Admin: ${email}${process.env.ADMIN_PASSWORD ? "" : ` / ${password}  <-- change this!`}`);
}

main().finally(() => prisma.$disconnect());
