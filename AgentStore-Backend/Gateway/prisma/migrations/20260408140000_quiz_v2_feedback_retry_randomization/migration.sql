-- AlterTable
ALTER TABLE "Question" ADD COLUMN     "explanation" TEXT;
ALTER TABLE "Question" ADD COLUMN     "answerChoices" JSONB;

-- AlterTable
ALTER TABLE "QuizAttempt" ADD COLUMN     "variant" JSONB;

-- CreateTable
CREATE TABLE "QuizAttemptSession" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "quizId" TEXT NOT NULL,
    "mode" TEXT NOT NULL,
    "variant" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QuizAttemptSession_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "QuizAttemptSession_userId_idx" ON "QuizAttemptSession"("userId");

-- CreateIndex
CREATE INDEX "QuizAttemptSession_lessonId_idx" ON "QuizAttemptSession"("lessonId");

-- CreateIndex
CREATE INDEX "QuizAttemptSession_quizId_idx" ON "QuizAttemptSession"("quizId");

-- CreateIndex
CREATE INDEX "QuizAttemptSession_userId_lessonId_idx" ON "QuizAttemptSession"("userId", "lessonId");

