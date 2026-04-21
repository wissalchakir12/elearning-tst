/*
  Warnings:

  - The `level` column on the `Course` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `objectives` column on the `Course` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "CourseLevel" AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED');

-- AlterTable
ALTER TABLE "Course" ADD COLUMN     "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
DROP COLUMN "level",
ADD COLUMN     "level" "CourseLevel" NOT NULL DEFAULT 'BEGINNER',
DROP COLUMN "objectives",
ADD COLUMN     "objectives" TEXT[] DEFAULT ARRAY[]::TEXT[];
