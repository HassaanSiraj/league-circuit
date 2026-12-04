/*
  Tenant isolation: add tenantId to Player, Team, Tournament.
  tenantId = the admin User.id who owns that record (= createdById).
  
  Migration steps:
  1. Add column as nullable (to avoid "no default" failure on non-empty tables)
  2. Backfill from createdById (always the same value at row creation)
  3. Set NOT NULL constraint
  4. Add indexes and foreign keys
*/

-- Step 1: Add nullable columns
ALTER TABLE "Player" ADD COLUMN "tenantId" UUID;
ALTER TABLE "Team" ADD COLUMN "tenantId" UUID;
ALTER TABLE "Tournament" ADD COLUMN "tenantId" UUID;

-- Step 2: Backfill from createdById (which is the owner admin's User.id)
UPDATE "Player" SET "tenantId" = "createdById" WHERE "tenantId" IS NULL;
UPDATE "Team" SET "tenantId" = "createdById" WHERE "tenantId" IS NULL;
UPDATE "Tournament" SET "tenantId" = "createdById" WHERE "tenantId" IS NULL;

-- Step 3: Make NOT NULL
ALTER TABLE "Player" ALTER COLUMN "tenantId" SET NOT NULL;
ALTER TABLE "Team" ALTER COLUMN "tenantId" SET NOT NULL;
ALTER TABLE "Tournament" ALTER COLUMN "tenantId" SET NOT NULL;

-- CreateIndex
CREATE INDEX "Player_tenantId_idx" ON "Player"("tenantId");

-- CreateIndex
CREATE INDEX "Team_tenantId_idx" ON "Team"("tenantId");

-- CreateIndex
CREATE INDEX "Tournament_tenantId_idx" ON "Tournament"("tenantId");

-- AddForeignKey
ALTER TABLE "Player" ADD CONSTRAINT "Player_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Team" ADD CONSTRAINT "Team_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tournament" ADD CONSTRAINT "Tournament_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
