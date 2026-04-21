-- CreateTable
CREATE TABLE "LessonQuizProgress" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "quizId" TEXT NOT NULL,
    "passed" BOOLEAN NOT NULL DEFAULT false,
    "bestScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "attemptCount" INTEGER NOT NULL DEFAULT 0,
    "lastAttemptAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LessonQuizProgress_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "LessonQuizProgress_userId_lessonId_key" ON "LessonQuizProgress"("userId", "lessonId");

-- CreateIndex
CREATE INDEX "LessonQuizProgress_userId_idx" ON "LessonQuizProgress"("userId");

-- CreateIndex
CREATE INDEX "LessonQuizProgress_lessonId_idx" ON "LessonQuizProgress"("lessonId");

-- AddForeignKey
ALTER TABLE "LessonQuizProgress" ADD CONSTRAINT "LessonQuizProgress_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LessonQuizProgress" ADD CONSTRAINT "LessonQuizProgress_quizId_fkey" FOREIGN KEY ("quizId") REFERENCES "Quiz"("id") ON DELETE CASCADE ON UPDATE CASCADE;
