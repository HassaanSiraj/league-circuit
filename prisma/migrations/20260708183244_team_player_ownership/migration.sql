-- AlterTable: add nullable first so existing rows can be backfilled
ALTER TABLE "Player" ADD COLUMN     "createdById" UUID;
ALTER TABLE "Team" ADD COLUMN     "createdById" UUID;

-- Backfill: dev/test data only (no ownership signal exists pre-migration) -
-- assign pre-existing rows to the earliest-created user.
UPDATE "Player" SET "createdById" = (SELECT "id" FROM "User" ORDER BY "createdAt" ASC LIMIT 1) WHERE "createdById" IS NULL;
UPDATE "Team" SET "createdById" = (SELECT "id" FROM "User" ORDER BY "createdAt" ASC LIMIT 1) WHERE "createdById" IS NULL;

-- AlterTable: now enforce NOT NULL
ALTER TABLE "Player" ALTER COLUMN "createdById" SET NOT NULL;
ALTER TABLE "Team" ALTER COLUMN "createdById" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "Player" ADD CONSTRAINT "Player_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Team" ADD CONSTRAINT "Team_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
