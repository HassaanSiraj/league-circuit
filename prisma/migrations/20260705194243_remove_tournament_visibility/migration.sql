-- AlterTable
ALTER TABLE "Tournament" DROP COLUMN "passwordHash",
DROP COLUMN "visibility";

-- DropEnum
DROP TYPE "Visibility";

