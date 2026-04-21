-- DropIndex
DROP INDEX IF EXISTS "User_emailVerifiedAt_idx";

-- AlterTable
ALTER TABLE "User" DROP COLUMN IF EXISTS "emailVerificationExpiresAt";
ALTER TABLE "User" DROP COLUMN IF EXISTS "emailVerificationTokenHash";
ALTER TABLE "User" DROP COLUMN IF EXISTS "emailVerifiedAt";
