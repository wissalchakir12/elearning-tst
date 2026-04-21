-- Add lesson resources (external links) + per-user click tracking.

CREATE TYPE "LessonResourceType" AS ENUM ('EXTERNAL_LINK');
CREATE TYPE "LessonResourceOpenMode" AS ENUM ('NEW_TAB');

CREATE TABLE "LessonResource" (
  "id" TEXT NOT NULL,
  "lessonId" TEXT NOT NULL,
  "type" "LessonResourceType" NOT NULL,
  "title" TEXT NOT NULL,
  "url" TEXT NOT NULL,
  "openMode" "LessonResourceOpenMode" NOT NULL DEFAULT 'NEW_TAB',
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "LessonResource_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "LessonResource_lessonId_sortOrder_idx" ON "LessonResource"("lessonId", "sortOrder");
CREATE INDEX "LessonResource_lessonId_type_idx" ON "LessonResource"("lessonId", "type");

ALTER TABLE "LessonResource"
  ADD CONSTRAINT "LessonResource_lessonId_fkey"
  FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "LessonResourceClick" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "resourceId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "LessonResourceClick_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "LessonResourceClick_userId_resourceId_key" ON "LessonResourceClick"("userId", "resourceId");
CREATE INDEX "LessonResourceClick_userId_idx" ON "LessonResourceClick"("userId");
CREATE INDEX "LessonResourceClick_resourceId_idx" ON "LessonResourceClick"("resourceId");

ALTER TABLE "LessonResourceClick"
  ADD CONSTRAINT "LessonResourceClick_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "LessonResourceClick"
  ADD CONSTRAINT "LessonResourceClick_resourceId_fkey"
  FOREIGN KEY ("resourceId") REFERENCES "LessonResource"("id") ON DELETE CASCADE ON UPDATE CASCADE;

