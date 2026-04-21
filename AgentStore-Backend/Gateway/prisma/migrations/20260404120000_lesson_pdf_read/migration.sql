-- Track per-user PDF reads for lesson completion.

CREATE TABLE "LessonPdfRead" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LessonPdfRead_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "LessonPdfRead_userId_documentId_key" ON "LessonPdfRead"("userId", "documentId");

CREATE INDEX "LessonPdfRead_userId_idx" ON "LessonPdfRead"("userId");

CREATE INDEX "LessonPdfRead_documentId_idx" ON "LessonPdfRead"("documentId");

ALTER TABLE "LessonPdfRead" ADD CONSTRAINT "LessonPdfRead_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "LessonPdfRead" ADD CONSTRAINT "LessonPdfRead_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "LessonPdfDocument"("id") ON DELETE CASCADE ON UPDATE CASCADE;
